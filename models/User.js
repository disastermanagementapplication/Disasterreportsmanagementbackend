const bcrypt = require('bcrypt');
const { ObjectId } = require('mongodb');

class User {
  constructor(db) {
    this.collection = db.collection('users');
  }

  async create(userData) {
    const { name, email, password, phone, role = 'user' } = userData;
    
    // Check if user exists
    const existingUser = await this.collection.findOne({ email });
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = {
      name,
      email,
      password: hashedPassword,
      phone: phone || '',
      role,
      profilePicture: '',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await this.collection.insertOne(user);
    return { ...user, _id: result.insertedId, password: undefined };
  }

  async findByEmail(email) {
    return await this.collection.findOne({ email });
  }

  async findById(id) {
    return await this.collection.findOne({ _id: new ObjectId(id) });
  }

  async updateById(id, updateData) {
    const update = { ...updateData, updatedAt: new Date() };
    
    if (update.password) {
      update.password = await bcrypt.hash(update.password, 10);
    }

    await this.collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: update }
    );
    
    return await this.findById(id);
  }

  async findAll() {
    return await this.collection.find({}, { projection: { password: 0 } }).toArray();
  }

  async updateRole(id, role) {
    await this.collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { role, updatedAt: new Date() } }
    );
  }

  async deactivateUser(id) {
    await this.collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { isActive: false, updatedAt: new Date() } }
    );
  }

  async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = User;
