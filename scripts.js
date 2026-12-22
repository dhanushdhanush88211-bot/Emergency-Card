const nameInput = document.getElementById("name");
const bloodInput = document.getElementById("bloodGroup");
const phoneInput = document.getElementById("phone");
const phoneError = document.getElementById("phoneError");
const phone2Input = document.getElementById("phone2");
const phone2Error = document.getElementById("phone2Error");
const allergiesInput = document.getElementById("allergies");
const downloadBtn = document.getElementById("downloadBtn");
const canvas = document.getElementById("cardCanvas");
const ctx = canvas.getContext("2d");

function getDigits(input) {
  return input ? input.value.replace(/\D/g, "") : "";
}

function drawQrOnCard(text, x, y, size) {
  if (typeof qrcode !== "function") return;

  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();

  const count = qr.getModuleCount();
  const pad = 8;
  const innerSize = size - pad * 2;
  const cellSize = innerSize / count;

  // White quiet zone for reliable offline scanning
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x, y, size, size);

  ctx.fillStyle = "#000000";
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.isDark(row, col)) {
        ctx.fillRect(
          x + pad + col * cellSize,
          y + pad + row * cellSize,
          Math.ceil(cellSize),
          Math.ceil(cellSize)
        );
      }
    }
  }
}

function drawCard() {
  const nameVal = (nameInput && nameInput.value.trim()) || "Not set";
  const bloodVal = (bloodInput && bloodInput.value.trim()) || "Not set";
  const phoneVal = (phoneInput && phoneInput.value.trim()) || "Not set";
  const backupPhone = (phone2Input && phone2Input.value.trim()) || "";
  const allergiesVal = (allergiesInput && allergiesInput.value.trim()) || "None";

  // Background
  ctx.fillStyle = "#111827";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Header bar
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(0, 0, canvas.width, 82);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px Arial";
  ctx.fillText("EMERGENCY CARD", 24, 50);

  // Name
  ctx.font = "14px Arial";
  ctx.fillStyle = "#9ca3af";
  ctx.fillText("NAME", 24, 122);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px Arial";
  ctx.fillText(nameVal, 24, 150);

  // Blood Group
  ctx.font = "14px Arial";
  ctx.fillStyle = "#9ca3af";
  ctx.fillText("BLOOD GROUP", 24, 196);
  ctx.fillStyle = "#fca5a5";
  ctx.font = "bold 28px Arial";
  ctx.fillText(bloodVal, 24, 228);

  // Primary Contact
  ctx.font = "14px Arial";
  ctx.fillStyle = "#9ca3af";
  ctx.fillText("EMERGENCY CONTACT", 24, 274);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 22px Arial";
  ctx.fillText(phoneVal, 24, 302);

  // Backup Contact (optional)
  let nextY = 354;
  if (backupPhone) {
    ctx.font = "14px Arial";
    ctx.fillStyle = "#9ca3af";
    ctx.fillText("BACKUP CONTACT", 24, 348);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px Arial";
    ctx.fillText(backupPhone, 24, 374);
    nextY = 418;
  }

  // Allergies / Conditions
  ctx.font = "14px Arial";
  ctx.fillStyle = "#9ca3af";
  ctx.fillText("ALLERGIES / CONDITIONS", 24, nextY);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 19px Arial";
  ctx.fillText(allergiesVal, 24, nextY + 26);

  // Centered offline QR code
  const summaryParts = [
    `Name: ${nameVal}`,
    `Blood: ${bloodVal}`,
    `ICE1: ${phoneVal}`
  ];
  if (backupPhone) summaryParts.push(`ICE2: ${backupPhone}`);
  summaryParts.push(`Allergies: ${allergiesVal}`);
  const summary = summaryParts.join(" | ");

  const boxSize = 156;
  const qrX = Math.round((canvas.width - boxSize) / 2);
  const qrY = Math.min(nextY + 46, canvas.height - boxSize - 18);

  if (typeof qrcode === "function") {
    drawQrOnCard(summary, qrX, qrY, boxSize);
  } else {
    ctx.strokeStyle = "#4b5563";
    ctx.strokeRect(qrX, qrY, boxSize, boxSize);
    ctx.fillStyle = "#9ca3af";
    ctx.font = "12px Arial";
    ctx.fillText("Add qrcode.min.js", qrX + 28, qrY + 74);
    ctx.fillText("to show QR code", qrX + 30, qrY + 92);
  }
}

[nameInput, bloodInput, phoneInput, phone2Input, allergiesInput].forEach((el) => {
  if (!el) return;
  el.addEventListener("input", drawCard);
  el.addEventListener("change", drawCard);
});

if (phoneInput && phoneError) {
  phoneInput.addEventListener("input", () => {
    if (getDigits(phoneInput).length === 10) {
      phoneError.textContent = "";
    }
  });
}

if (phone2Input && phone2Error) {
  phone2Input.addEventListener("input", () => {
    const digits2 = getDigits(phone2Input);
    if (digits2.length === 0 || digits2.length === 10) {
      phone2Error.textContent = "";
    }
  });
}

if (downloadBtn) {
  downloadBtn.addEventListener("click", () => {
    const digits1 = getDigits(phoneInput);
    const digits2 = getDigits(phone2Input);

    if (digits1.length !== 10) {
      if (phoneError) {
        phoneError.textContent = "Enter a valid 10-digit primary mobile number before downloading.";
      } else {
        alert("Please enter a valid 10-digit emergency contact number.");
      }
      phoneInput.focus();
      return;
    }
    if (phoneError) phoneError.textContent = "";

    if (digits2.length > 0 && digits2.length !== 10) {
      if (phone2Error) {
        phone2Error.textContent = "Enter a valid 10-digit backup number or leave it blank.";
      } else {
        alert("Please enter a valid 10-digit backup number or leave it blank.");
      }
      phone2Input.focus();
      return;
    }
    if (phone2Error) phone2Error.textContent = "";

    const link = document.createElement("a");
    link.download = "emergency-card.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  });
}

drawCard();