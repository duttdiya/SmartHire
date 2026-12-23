
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendOfferEmail = async (
  studentEmail,
  studentName,
  companyName,
  companyEmail,
  pdfPath
) => {
  await transporter.sendMail({
    from: `"SmartHire" <${process.env.EMAIL_USER}>`,
    to: studentEmail,

    // Replies can go to the company
    replyTo: companyEmail || process.env.EMAIL_USER,

    subject: `Job Offer from ${companyName}`,
    text: `Dear ${studentName},

Congratulations!

${companyName} has selected you for a position.

Your official offer letter is attached to this email.

Regards,
${companyName}
Via SmartHire Recruitment System`,

    attachments: [
      {
        filename: "Offer_Letter.pdf",
        path: pdfPath,
        contentType: "application/pdf",
      },
    ],
  });

  return true;
};

module.exports = { sendOfferEmail };
