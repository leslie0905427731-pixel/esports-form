// 貼上剛剛複製的 Apps Script 網頁應用程式網址
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyVwWZjMLbJ3JEBLuFbFFyaeLKZj7hkx1rdYVXuMXjUMJ43TSX7jle7D-zv30kIL9CSPQ/exec";

// 驗證台灣身分證格式：共 10 碼（1 碼英文字母 + 9 碼數字）
function isValidTaiwanId(id) {
  const cleanId = id.trim().toUpperCase();
  return /^[A-Z]\d{9}$/.test(cleanId);
}

// 驗證 Gmail 格式
function isValidGmail(email) {
  return /^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(email.trim());
}

// 驗證聯絡電話格式：國碼為 +886（或 886）時，須為 09 開頭共 10 碼數字
function isValidPhone(countryCode, phone) {
  const cleanCode = countryCode.trim();
  const cleanPhone = phone.trim();

  if (cleanCode === "+886" || cleanCode === "886") {
    return /^09\d{8}$/.test(cleanPhone);
  }
  // 其他國碼檢查 8~11 碼純數字
  return /^\d{8,11}$/.test(cleanPhone);
}

// 切換 Bootstrap 即時紅框 / 綠框狀態
function setFieldState(input, isValid, showErrorWhenEmpty = false) {
  const isEmpty = input.value.trim() === "";
  if (isEmpty && !showErrorWhenEmpty) {
    input.classList.remove("is-invalid", "is-valid");
    input.setCustomValidity("");
    return false;
  }

  if (isValid) {
    input.classList.remove("is-invalid");
    input.classList.add("is-valid");
    input.setCustomValidity("");
    return true;
  } else {
    input.classList.remove("is-valid");
    input.classList.add("is-invalid");
    input.setCustomValidity("輸入無效資料");
    return false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registrationForm");
  const submitBtn = form.querySelector('button[type="submit"]');
  const teamGroup = document.getElementById("teamNameGroup");
  const teamInput = document.getElementById("teamName");

  const countryCodeSelect = document.getElementById("countryCode");
  const phoneInput = document.getElementById("phone");
  const emailInput = document.getElementById("email");
  const nationalIdInput = document.getElementById("nationalId");

  const cancelToast = new bootstrap.Toast(document.getElementById("cancelToast"));
  const summaryModal = new bootstrap.Modal(document.getElementById("summaryModal"));

  // 即時驗證三個關鍵欄位
  const checkPhone = (force = false) =>
    setFieldState(phoneInput, isValidPhone(countryCodeSelect.value, phoneInput.value), force);

  const checkEmail = (force = false) =>
    setFieldState(emailInput, isValidGmail(emailInput.value), force);

  const checkId = (force = false) =>
    setFieldState(nationalIdInput, isValidTaiwanId(nationalIdInput.value), force);

  // 邊打字邊即時檢查並顯示紅字
  phoneInput.addEventListener("input", () => checkPhone(false));
  countryCodeSelect.addEventListener("change", () => checkPhone(false));
  emailInput.addEventListener("input", () => checkEmail(false));
  nationalIdInput.addEventListener("input", () => checkId(false));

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
    [phoneInput, emailInput, nationalIdInput].forEach((el) => {
      el.classList.remove("is-invalid", "is-valid");
      el.setCustomValidity("");
    });
    teamGroup.classList.add("d-none");
    teamInput.required = false;
    cancelToast.show();
  });

  // 表單驗證與送出至 Google 試算表
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // 送出前強制檢查三個欄位
    const isPhoneOk = checkPhone(true);
    const isEmailOk = checkEmail(true);
    const isIdOk = checkId(true);

    form.classList.add("was-validated");

    // 只要有任何一項無效就直接擋下，不允許送出
    if (!isPhoneOk || !isEmailOk || !isIdOk || !form.checkValidity()) {
      return;
    }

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
      phone: `${countryCodeSelect.value} ${phoneInput.value.trim()}`,
      email: emailInput.value.trim(),
      birthday: `${year}/${month}/${day}`,
      inTaiwan: inTaiwan,
      nationalId: nationalIdInput.value.trim().toUpperCase()
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "傳送中...";

    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        body: JSON.stringify(payload)
      });

      document.getElementById("summaryContent").innerHTML = `
        <p class="mb-2"><strong>賽事名稱：</strong>MRT傳說對決線上挑戰賽</p>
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
      [phoneInput, emailInput, nationalIdInput].forEach((el) => {
        el.classList.remove("is-invalid", "is-valid");
        el.setCustomValidity("");
      });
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