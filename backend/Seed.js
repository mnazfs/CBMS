const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

const Student = require('./models/Student');
const BusStop = require('./models/BusStop');
const BusRoute = require('./models/BusRoute');
const Bus = require('./models/Bus');
const Driver = require('./models/Driver');
const Credential = require('./models/Credential');

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Database connected'))
    .catch((err) => console.error('Database connection failed:', err));

const seedData = async() => {
    try {
        // Clear existing data
        await Promise.all([
            Student.deleteMany({}),
            BusStop.deleteMany({}),
            BusRoute.deleteMany({}),
            Bus.deleteMany({}),
            Driver.deleteMany({}),
        ]);
        console.log('Existing data cleared');

        // Create bus stops
        const busStops = [
            { stopName: "Palarivattom" },
            { stopName: "Edapally" },
            { stopName: "Kalamassery" },
            { stopName: "Aluva" },
            { stopName: "Angamaly" },
            { stopName: "Kalady" },
            { stopName: "Perumbavoor" },
            { stopName: "Kothamangalam" },
            { stopName: "Muvattupuzha" },
            { stopName: "Thodupuzha" }
        ];
        await BusStop.insertMany(busStops);
        console.log('Bus stops data inserted successfully');

        // Create bus routes
        const busRoutes = [
            {
                startingPlace: "Palarivattom",
                destination: "College",
                stops: ["Palarivattom", "Edapally", "Kalamassery"]
            },
            {
                startingPlace: "Aluva",
                destination: "College",
                stops: ["Aluva", "Angamaly", "Kalady"]
            },
            {
                startingPlace: "Kothamangalam",
                destination: "College",
                stops: ["Kothamangalam", "Perumbavoor", "Kalady"]
            },
            {
                startingPlace: "Muvattupuzha",
                destination: "College",
                stops: ["Muvattupuzha", "Thodupuzha", "Kothamangalam"]
            }
        ];
        await BusRoute.insertMany(busRoutes);
        console.log('Bus routes data inserted successfully');

        // Create buses
        const buses = [
            {
                busNo: "KL-07-AA-1001",
                registrationNo: "REG001",
                seatCapacity: 45,
                isAvailable: true
            },
            {
                busNo: "KL-07-AA-1002",
                registrationNo: "REG002",
                seatCapacity: 50,
                isAvailable: true
            },
            {
                busNo: "KL-07-AA-1003",
                registrationNo: "REG003",
                seatCapacity: 45,
                isAvailable: true
            },
            {
                busNo: "KL-07-AA-1004",
                registrationNo: "REG004",
                seatCapacity: 50,
                isAvailable: true
            }
        ];
        await Bus.insertMany(buses);
        console.log('Buses data inserted successfully');

        // Hash password function
        const hashPassword = async (password) => {
            const salt = await bcrypt.genSalt(10);
            return bcrypt.hash(password, salt);
        };

        // Create all credentials
        const credentials = [
            // Driver credentials
            {
                username: "driver1",
                password: await hashPassword("password123"),
                role: "driver"
            },
            {
                username: "driver2",
                password: await hashPassword("password123"),
                role: "driver"
            },
            {
                username: "driver3",
                password: await hashPassword("password123"),
                role: "driver"
            },
            {
                username: "driver4",
                password: await hashPassword("password123"),
                role: "driver"
            },
            // Secretary credential
            {
                username: "secretary",
                password: await hashPassword("bussec123"),
                role: "secretary"
            },
            // Student credentials
            {
                username: "naseef",
                password: await hashPassword("naseef123"),
                role: "student"
            },
            {
                username: "sufaida",
                password: await hashPassword("sufaida123"),
                role: "student"
            },
            {
                username: "farhan",
                password: await hashPassword("farhan123"),
                role: "student"
            },
            {
                username: "asish",
                password: await hashPassword("asish123"),
                role: "student"
            }
        ];

        const savedCredentials = await Credential.insertMany(credentials);
        console.log('Credentials data inserted successfully');

        // Create drivers with their credential IDs
        const drivers = [
            {
                credentialId: savedCredentials[0]._id,
                fullName: "John Driver",
                licence: "LIC001",
                phoneNo: "9876543210",
                isAvailable: true
            },
            {
                credentialId: savedCredentials[1]._id,
                fullName: "Mike Driver",
                licence: "LIC002",
                phoneNo: "9876543211",
                isAvailable: true
            },
            {
                credentialId: savedCredentials[2]._id,
                fullName: "Sarah Driver",
                licence: "LIC003",
                phoneNo: "9876543212",
                isAvailable: true
            },
            {
                credentialId: savedCredentials[3]._id,
                fullName: "Tom Driver",
                licence: "LIC004",
                phoneNo: "9876543213",
                isAvailable: true
            }
        ];
        await Driver.insertMany(drivers);
        console.log('Drivers data inserted successfully');

        // Create students with their credential IDs
        const students = [
            {
                credentialId: savedCredentials[5]._id, // mnaseef2k02's credential
                admissionNo: "9602",
                firstName: "Muhammed",
                lastName: "Naseef",
                branch: "CSE",
                email: "mnaseef2k02@gmail.com",
                universityRegNo: "IDK22CS067",
                phoneNo: "6238062964",
                hasEPass: false,
                busStop: "Kalady"
            },
            {
                credentialId: savedCredentials[6]._id, // kpsufaida's credential
                admissionNo: "10403",
                firstName: "Sufaida",
                lastName: "K P",
                branch: "CSE",
                email: "kpsufaida@gmail.com",
                universityRegNo: "LIDK22CS076",
                phoneNo: "9037308542",
                hasEPass: false,
                busStop: "Kothamangalam"
            },
            {
                credentialId: savedCredentials[7]._id, // farhanbasheer's credential
                admissionNo: "9723",
                firstName: "Farhan",
                lastName: "Basheer",
                branch: "CSE",
                email: "farhanbasheer@gmail.com",
                universityRegNo: "IDK22CS031",
                phoneNo: "9876543212",
                hasEPass: false,
                busStop: "Aluva"
            },
            {
                credentialId: savedCredentials[8]._id, // asishs's credential
                admissionNo: "10504",
                firstName: "Asish",
                lastName: "S",
                branch: "CSE",
                email: "asishs@gmail.com",
                universityRegNo: "LIDK22CS073",
                phoneNo: "9876543213",
                hasEPass: false,
                busStop: "Palarivattom"
            }
        ];

        await Student.insertMany(students);
        console.log('Students data inserted successfully');

    } catch(error) {
        console.error('Insertion failed: ', error);
    } finally {
        mongoose.connection.close();
        console.log('Connection closed');
    }
}

seedData();