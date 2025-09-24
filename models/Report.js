const { ObjectId } = require('mongodb');

class Report {
  constructor(db) {
    this.collection = db.collection('reports');
  }

  async create(reportData) {
    const report = {
      ...reportData,
      status: 'Pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await this.collection.insertOne(report);
    return { ...report, _id: result.insertedId };
  }

  async findByUserId(userId) {
    return await this.collection.find({ userId: new ObjectId(userId) }).toArray();
  }

  async findById(id) {
    return await this.collection.findOne({ _id: new ObjectId(id) });
  }

  async findAll() {
    return await this.collection.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $unwind: '$user'
      },
      {
        $project: {
          title: 1,
          description: 1,
          category: 1,
          location: 1,
          mediaUrl: 1,
          status: 1,
          createdAt: 1,
          updatedAt: 1,
          'user.name': 1,
          'user.email': 1
        }
      },
      {
        $sort: { createdAt: -1 }
      }
    ]).toArray();
  }

  async updateById(id, updateData) {
    const update = { ...updateData, updatedAt: new Date() };
    await this.collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: update }
    );
    return await this.findById(id);
  }

  async deleteById(id) {
    await this.collection.deleteOne({ _id: new ObjectId(id) });
  }

  async updateStatus(id, status) {
    await this.collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status, updatedAt: new Date() } }
    );
  }

  async getStatistics() {
    const statusStats = await this.collection.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]).toArray();

    const categoryStats = await this.collection.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]).toArray();

    return { statusStats, categoryStats };
  }
}

module.exports = Report;
