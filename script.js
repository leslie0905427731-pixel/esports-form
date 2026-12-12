// 貼上剛剛複製的 Apps Script 網頁應用程式網址
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyVwWZjMLbJ3JEBLuFbFFyaeLKZj7hkx1rdYVXuMXjUMJ43TSX7jle7D-zv30kIL9CSPQ/exec";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registrationForm");
  const submitBtn = form.querySelector('button[type="submit"]');
  const teamGroup = document.getElementById("teamNameGroup");
  const teamInput = document.getElementById("teamName");

  const cancelToast = new bootstrap.Toast(document.getElementById("cancelToast"));
  const summaryModal = new bootstrap.Modal(document.getElementById("summaryModal"));

  // 切換個人賽 / 團體賽
  document.querySelectorAll('input[name="category"]').forEach((radio) => {
    radio.addEventListener("change", (e) => {
      const isTeam = e.target.value === "團體賽";
      teamGroup.classList.toggle("d-none", !isTeam);
      teamInput.required = isTeam;
      if (!isTeam) teamInput.value = "";
    });
  });

  // 取消重設
  document.getElementById("cancelBtn").addEventListener("click", () => {
    form.reset();
    form.classList.remove("was-validated");
    teamGroup.classList.add("d-none");
    teamInput.required = false;
    cancelToast.show();
  });

  // 表單驗證與送出至 Google 試算表
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;

    const category = document.querySelector('input[name="category"]:checked').value;
    const inTaiwan = document.querySelector('input[name="inTaiwan"]:checked').value;
    const year = document.getElementById("birthYear").value;
    const month = document.getElementById("birthMonth").value;
    const day = document.getElementById("birthDay").value;

    const payload = {
      gameNickname: document.getElementById("gameNickname").value,
      gameUid: document.getElementById("gameUid").value,
      gameRank: document.getElementById("gameRank").value,
      category: category,
      teamName: category === "團體賽" ? teamInput.value : "無",
      realName: document.getElementById("realName").value,
      phone: `${document.getElementById("countryCode").value} ${document.getElementById("phone").value}`,
      email: document.getElementById("email").value,
      birthday: `${year}/${month}/${day}`,
      inTaiwan: inTaiwan,
      nationalId: document.getElementById("nationalId").value.toUpperCase()
    };

    // 鎖定按鈕避免重複送出
    submitBtn.disabled = true;
    submitBtn.textContent = "傳送中...";

    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        body: JSON.stringify(payload)
      });

      document.getElementById("summaryContent").innerHTML = `
        <p class="mb-2"><strong>賽事名稱：</strong>待定</p>
        <p class="mb-2"><strong>遊戲暱稱：</strong>${payload.gameNickname}</p>
        <p class="mb-2"><strong>遊戲UID：</strong>${payload.gameUid}</p>
        <p class="mb-2"><strong>遊戲排位：</strong>${payload.gameRank}</p>
        <p class="mb-2"><strong>參賽組別：</strong>${payload.category}${category === "團體賽" ? `（${payload.teamName}）` : ""}</p>
        <p class="mb-2"><strong>真實姓名：</strong>${payload.realName}</p>
        <p class="mb-2"><strong>聯絡電話：</strong>${payload.phone}</p>
        <p class="mb-2"><strong>電子信箱：</strong>${payload.email}</p>
        <p class="mb-2"><strong>生日：</strong>${payload.birthday}</p>
        <p class="mb-2"><strong>居住在台灣：</strong>${payload.inTaiwan}</p>
        <p class="mb-0"><strong>身分證字號：</strong>${payload.nationalId}</p>
      `;
      summaryModal.show();
      form.reset();
      form.classList.remove("was-validated");
      teamGroup.classList.add("d-none");
      teamInput.required = false;
    } catch (error) {
      alert("送出失敗，請檢查網路連線或稍後再試。");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "完成";
    }
  });
});
