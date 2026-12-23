
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

const generateOfferLetter = (details) => {
  return new Promise((resolve, reject) => {
    try {
      const folderPath = path.join(__dirname, "../uploads/offer-letters");

      // Create folder if it doesn't exist
      fs.mkdirSync(folderPath, { recursive: true });

      const fileName = `offer-${Date.now()}.pdf`;
      const filePath = path.join(folderPath, fileName);

      const doc = new PDFDocument({
        size: "A4",
        margin: 55,
      });

      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      // Company heading
      doc
        .fontSize(24)
        .fillColor("#1e40af")
        .font("Helvetica-Bold")
        .text(details.companyName, { align: "center" });

      doc.moveDown(0.5);

      doc
        .fontSize(11)
        .fillColor("#64748b")
        .font("Helvetica")
        .text("OFFICIAL OFFER LETTER", { align: "center" });

      doc.moveDown(2);

      doc
        .fontSize(11)
        .fillColor("#000000")
        .text(`Date: ${new Date().toLocaleDateString("en-IN")}`);

      doc.moveDown();

      doc.text(`Dear ${details.studentName},`);

      doc.moveDown();

      doc.text(
        `We are pleased to offer you the position of ${details.designation} at ${details.companyName}. After reviewing your application and qualifications, we are happy to welcome you to our team.`
      );

      doc.moveDown();

      doc.font("Helvetica-Bold").text("Offer Details");

      doc.moveDown(0.5);

      doc.font("Helvetica");

      doc.text(`Designation: ${details.designation}`);
      doc.text(`Annual Package: ${details.salary}`);
      doc.text(`Joining Date: ${details.joiningDate}`);

      doc.moveDown();

      doc.text(
        details.message ||
          "We look forward to having you as a valuable member of our team."
      );

      doc.moveDown(2);

      doc.text("Sincerely,");

      doc.moveDown();

      doc.font("Helvetica-Bold").text(details.companyName);

      doc.moveDown(2);

      doc
        .fontSize(9)
        .fillColor("#64748b")
        .text("Generated through SmartHire Recruitment System", {
          align: "center",
        });

      doc.end();

      stream.on("finish", () => resolve(filePath));
      stream.on("error", reject);
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateOfferLetter };
