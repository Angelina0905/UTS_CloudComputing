require("dotenv").config();
const express = require("express");
const mysql = require("mysql2");
const AWS = require("aws-sdk");
const multer = require("multer");
const multerS3 = require("multer-s3");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const db = mysql.createConnection({
host: process.env.DB_HOST,
user: process.env.DB_USER,
password: process.env.DB_PASS,
database: process.env.DB_NAME
});



db.connect(err => {
if (err) {
console.log("DB Error:", err);
} else {
console.log("Connected to RDS");
}
});

AWS.config.update({
accessKeyId: process.env.AWS_ACCESS_KEY_ID,
secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
region: process.env.AWS_REGION
});

const s3 = new AWS.S3();

const upload = multer({
storage: multerS3({
s3: s3,
bucket: process.env.AWS_BUCKET_NAME,
acl: "public-read",
key: function (req, file, cb) {
cb(null, Date.now().toString() + "-" + file.originalname);
}
})
});

app.get("/", (req, res) => {
res.send(`     <h2>CleanCity - Laporan Sampah</h2>     <form action="/laporan" method="post" enctype="multipart/form-data">       <input type="text" name="lokasi" placeholder="Lokasi" required/><br/><br/>       <textarea name="deskripsi" placeholder="Deskripsi" required></textarea><br/><br/>       <input type="file" name="foto" required/><br/><br/>       <button type="submit">Kirim Laporan</button>     </form>
  `);
});

app.post("/laporan", upload.single("foto"), (req, res) => {
const { lokasi, deskripsi } = req.body;
const foto_url = req.file.location;

const sql = "INSERT INTO laporan (lokasi, deskripsi, foto_url, status) VALUES (?, ?, ?, 'menunggu')";
db.query(sql, [lokasi, deskripsi, foto_url], (err) => {
if (err) return res.send(err);
res.send("Laporan berhasil dikirim");
});
});

app.get("/laporan", (req, res) => {
db.query("SELECT * FROM laporan", (err, result) => {
if (err) return res.send(err);
res.json(result);
});
});

app.listen(3000, () => {
console.log("Server running on port 3000");
});
