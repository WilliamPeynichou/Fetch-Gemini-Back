import { connect } from './src/db';

try {
  await connect();
  console.log('Connected to the database');
} catch (error) {
  console.error('Error connecting to the database:', error);
}