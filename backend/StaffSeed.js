const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

const Staff = require('./models/Staff');
const Credential = require('./models/Credential');

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Database connected'))
    .catch((err) => console.error('Database connection failed:', err));

const seedData = async () => {
    try {
        // Clear existing data
        await Promise.all([
            Staff.deleteMany({}),
            Credential.deleteMany({})
        ]);
        console.log('Existing data cleared');

        const hashPassword = async (password) => {
            const salt = await bcrypt.genSalt(10);
            return bcrypt.hash(password, salt);
        };

        // Create staff credentials
        const credentials = [
            {
                username: "staff1",
                password: await hashPassword("staffno1"),
                role: "staff"
            },
            {
                username: "staff2",
                password: await hashPassword("staffno2"),
                role: "staff"
            },
            {
                username: "staff3",
                password: await hashPassword("staffno3"),
                role: "staff"
            }
        ];

        const savedCredentials = await Credential.insertMany(credentials);
        console.log('Staff credentials inserted successfully');

        // Create staff members
        const staffMembers = [
            {
                credentialId: savedCredentials[0]._id,
                firstName: "Staff",
                lastName: "1",
                email: "staff1@gmail.com",
                designation: "Assistant Professor",
                phoneNo: "9876543214"
            },
            {
                credentialId: savedCredentials[1]._id,
                firstName: "Staff",
                lastName: "2",
                email: "staff2@gmail.com",
                designation: "Associate Professor",
                phoneNo: "9876543215"
            },
            {
                credentialId: savedCredentials[2]._id,
                firstName: "Staff",
                lastName: "3",
                email: "staff3@gmail.com",
                designation: "Professor",
                phoneNo: "9876543216"
            }
        ];

        await Staff.insertMany(staffMembers);
        console.log('Staff data inserted successfully');

    } catch(error) {
        console.error('Insertion failed: ', error);
    } finally {
        mongoose.connection.close();
        console.log('Connection closed');
    }
};

seedData();