const app = require("./src/app");
const connectDB = require("./src/configs/databaes");

require("dotenv").config();
const port = process.env.PORT || 5000;

app.listen(port, () => {
  connectDB();
  console.log(`Server is running on port ${port}`);
});
