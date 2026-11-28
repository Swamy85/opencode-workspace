import 'dotenv/config';
import mongoose from 'mongoose';
import Project from '../models/Project.js';
import Activity from '../models/Activity.js';
import Message from '../models/Message.js';
import { buildSampleProjects, buildSampleMessages } from './sampleData.js';

const force = process.argv.includes('--force');

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    if (force) {
      await Promise.all([Project.deleteMany({}), Activity.deleteMany({}), Message.deleteMany({})]);
      console.log('Cleared existing demo data (--force)');
    }

    const count = await Project.countDocuments();
    if (count > 0) {
      console.log(`Skipping seed: ${count} project(s) already exist. Use "npm run seed -- --force" to reset.`);
      await mongoose.disconnect();
      return;
    }

    const projects = await Project.create(buildSampleProjects());
    console.log(`Seeded ${projects.length} projects`);

    const messages = await Message.create(buildSampleMessages(projects.map((p) => p._id.toString())));
    console.log(`Seeded ${messages.length} chat messages`);

    await Activity.create({
      type: 'system',
      title: 'Workspace initialised',
      message: `Demo workspace seeded with ${projects.length} projects across 6 categories.`,
      actor: 'System',
      meta: { seeded: true },
    });
    console.log('Seeded activity feed');

    await mongoose.disconnect();
    console.log('Seed complete');
  } catch (err) {
    console.error('Seed failed:', err.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
};

run();
