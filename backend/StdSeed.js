const mongoose = require('mongoose');
const Student = require('./models/Student'); // Adjust the path as necessary
const Credential = require('./models/Credential'); // Adjust the path as necessary
const faker = require('faker'); // Use faker for generating random data
const bcrypt = require('bcrypt');
require('dotenv').config();

// Connect to your MongoDB database
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Database connected'))
    .catch((err) => console.error('Database connection failed:', err));

const busStops = [
  { _id: '67ea8bfec2500e680aee02e8', stopName: 'Palarivattom' },
  { _id: '67ea8bfec2500e680aee02eb', stopName: 'Aluva' },
  { _id: '67ea8bfec2500e680aee02ec', stopName: 'Angamaly' },
  { _id: '67ea8bfec2500e680aee02e9', stopName: 'Edapally' },
  { _id: '67ea8bfec2500e680aee02ed', stopName: 'Kalady' },
  { _id: '67ea8bfec2500e680aee02ea', stopName: 'Kalamassery' },
  { _id: '67ea8bfec2500e680aee02ee', stopName: 'Perumbavoor' },
];

const seedStudents = async () => {
  try {

    const students = [];
    const credentials = [];

    for (let i = 0; i < 100; i++) {
      const firstName = faker.name.firstName();
      const lastName = faker.name.lastName();
      const email = faker.internet.email(firstName, lastName);
      const admissionNo = faker.datatype.uuid();
      const universityRegNo = faker.datatype.uuid();
      const phoneNo = faker.phone.phoneNumber();
      const branch = faker.commerce.department();
      const password = faker.internet.password();

      // Randomly select a bus stop from the provided set
      const busStop = busStops[Math.floor(Math.random() * busStops.length)].stopName;

      // Create a new credential
      const credential = new Credential({
        username: email,
        password: await bcrypt.hash(password, 10),
        role: 'student',
      });

      await credential.save();

      // Create a new student
      const student = new Student({
        credentialId: credential._id,
        admissionNo: admissionNo,
        firstName: firstName,
        lastName: lastName,
        branch: branch,
        email: email,
        universityRegNo: universityRegNo,
        phoneNo: phoneNo,
        hasEPass: true,
        busStop: busStop,
      });

      students.push(student);
    }

    // Insert all students into the database
    await Student.insertMany(students);

    console.log('Seed data inserted successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedStudents();