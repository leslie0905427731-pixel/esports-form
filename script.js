document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registrationForm");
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

  // Bootstrap 表單驗證與送出摘要
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;

    const category = document.querySelector('input[name="category"]:checked').value;
    const inTaiwan = document.querySelector('input[name="inTaiwan"]:checked').value;
    const year = document.getElementById("birthYear").value;
    const month = document.getElementById("birthMonth").value;
    const day = document.getElementById("birthDay").value;

    document.getElementById("summaryContent").innerHTML = `
      <p class="mb-2"><strong>賽事名稱：</strong>待定</p>
      <p class="mb-2"><strong>遊戲暱稱：</strong>${document.getElementById("gameNickname").value}</p>
      <p class="mb-2"><strong>遊戲UID：</strong>${document.getElementById("gameUid").value}</p>
      <p class="mb-2"><strong>遊戲排位：</strong>${document.getElementById("gameRank").value}</p>
      <p class="mb-2"><strong>參賽組別：</strong>${category}${category === "團體賽" ? `（${teamInput.value}）` : ""}</p>
      <p class="mb-2"><strong>真實姓名：</strong>${document.getElementById("realName").value}</p>
      <p class="mb-2"><strong>聯絡電話：</strong>${document.getElementById("countryCode").value} ${document.getElementById("phone").value}</p>
      <p class="mb-2"><strong>電子信箱：</strong>${document.getElementById("email").value}</p>
      <p class="mb-2"><strong>生日：</strong>${year}/${month}/${day}</p>
      <p class="mb-2"><strong>居住在台灣：</strong>${inTaiwan}</p>
      <p class="mb-0"><strong>身分證字號：</strong>${document.getElementById("nationalId").value.toUpperCase()}</p>
    `;
    summaryModal.show();
  });
});