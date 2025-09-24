const { ObjectId } = require('mongodb');

class AuditLog {
  constructor(db) {
    this.collection = db.collection('auditLogs');
  }

  async create(logData) {
    const log = {
      ...logData,
      timestamp: new Date()
    };

    const result = await this.collection.insertOne(log);
    return { ...log, _id: result.insertedId };
  }

  async findAll() {
    return await this.collection.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'adminId',
          foreignField: '_id',
          as: 'admin'
        }
      },
      {
        $unwind: '$admin'
      },
      {
        $project: {
          action: 1,
          targetType: 1,
          targetId: 1,
          details: 1,
          timestamp: 1,
          'admin.name': 1,
          'admin.email': 1
        }
      },
      {
        $sort: { timestamp: -1 }
      }
    ]).toArray();
  }
}

module.exports = AuditLog;
