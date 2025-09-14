const mongoose = require("mongoose");
const Driver = require("./models/Driver");
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("Database connected"))
    .catch((err) => console.error("Connection failed"));

const seedData = async () => {
  try {
    
    await Driver.deleteMany({});
    
    const drivers = await Driver.insertMany([
      {
        credentialId: new mongoose.Types.ObjectId(),
        fullName: "Driver 1",
        licence: "DL-123456",
        phoneNo: "9876543210",
        isAvailable: true,
      },
      {
        credentialId: new mongoose.Types.ObjectId(),
        fullName: "Driver 2",
        licence: "DL-789012",
        phoneNo: "9876543211",
        isAvailable: true,
      },
      {
        credentialId: new mongoose.Types.ObjectId(),
        fullName: "Driver 3",
        licence: "DL-345678",
        phoneNo: "9876543212",
        isAvailable: true,
      },
    ]);

    console.log("✅ Drivers inserted successfully!");

    // ✅ Close connection
    mongoose.connection.close();
  } catch (err) {
    console.error("❌ Error inserting seed data:", err);
    mongoose.connection.close();
  }
};

seedData();
