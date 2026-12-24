import app from "./app";

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  console.log(`SobujBox server running on http://localhost:${PORT}`);
});
