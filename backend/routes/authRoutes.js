const express = require('express');
const bcrypt = require('bcrypt');
const Credential = require('../models/Credential');
const Student = require('../models/Student');
const Staff = require('../models/Staff');
const Driver = require('../models/Driver');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const credential = await Credential.findOne({ username });

    if (!credential) {
      return res.status(401).send({ error: 'Invalid username or password' });
    }

    const isMatch = await credential.comparePassword(password);
    if (!isMatch) {
      return res.status(401).send({ error: 'Invalid username or password' });
    }

    let userDetails = null;

    switch (credential.role) {
      case 'student':
        userDetails = await Student.findOne({ credentialId: credential._id }).populate('credentialId');
        break;
      case 'staff':
        userDetails = await Staff.findOne({ credentialId: credential._id }).populate('credentialId');
        break;
      case 'driver':
        userDetails = await Driver.findOne({ credentialId: credential._id }).populate('credentialId');
        break;
      case 'secretary':
        return res.send({ message: 'Login successful', role: credential.role });
      default:
        return res.status(400).send({ error: 'Invalid role' });
    }

    if (!userDetails) {
      return res.status(404).send({ error: 'User details not found' });
    }

    res.send({
      message: 'Login successful',
      role: credential.role,
      user: userDetails,
    });

  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

module.exports = router;
