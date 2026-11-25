const app = require('./app');

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`CallBengkel jalan di http://localhost:${PORT}`);
});
