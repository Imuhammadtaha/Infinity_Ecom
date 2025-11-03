import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

// Function to send email notification
const sendNotification = async (message) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.UEMAIL,
      pass: process.env.UPASS,
    },
  });

  const mailOptions = {
    from: process.env.UEMAIL,
    to: process.env.DEMAIL,
    subject: "Low Inventory Notification",
    text: message,
  };

  await transporter.sendMail(mailOptions);
};

export { sendNotification };
