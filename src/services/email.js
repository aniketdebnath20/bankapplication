const nodemailer = require("nodemailer");
const dotenv = require("dotenv");

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    type: "OAuth2",
    user: process.env.EMAIL_PASS,
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
  },
});

const sendEmail = async ({ to, subject, text, html }) => {
  try {
    const info = await transporter.sendMail({
      from: `"Backend Bank Services" <${process.env.EMAIL_PASS}>`,
      to,
      subject,
      text,
      html,
    });

    console.log("message send", info.messageId);
  } catch (error) {
    console.log(error);
    console.log("email failed due to issues");
  }
};

const sendEmailWithAttachment = async (email, name) => {
  const subject = "Your Bank Services Statement";
  const text = `Hello ${name}, please find attached your bank statement.`;
  const html = `<p>Hello ${name},</p><p>Please find attached your bank statement.</p>`;

  await sendEmail({
    to: email,
    subject,
    text,
    html,
  });
};

module.exports = sendEmailWithAttachment;