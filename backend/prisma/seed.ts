/**
 * Development seed: one worker user and one employer user with profiles,
 * so the dashboards can be exercised locally. Safe to re-run.
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const worker = await prisma.user.upsert({
    where: { phoneNumber: '9000000001' },
    update: {},
    create: {
      fullName: 'Ravi Teja',
      phoneNumber: '9000000001',
      email: 'ravi.worker@localbridge.dev',
      preferredLanguage: 'te',
      city: 'Hyderabad',
      state: 'Telangana',
      phoneVerified: true,
      workerProfile: {
        create: {
          profession: 'electrician',
          skills: ['household wiring', 'fan and mixer repair', 'inverter installation'],
          experienceYears: 6,
          preferredEmploymentType: 'full-time',
          preferredLocation: 'Hyderabad',
        },
      },
    },
  });

  const employer = await prisma.user.upsert({
    where: { phoneNumber: '9000000002' },
    update: {},
    create: {
      fullName: 'Lakshmi Narayana',
      phoneNumber: '9000000002',
      email: 'lakshmi@srisaielectricals.dev',
      preferredLanguage: 'en',
      city: 'Hyderabad',
      state: 'Telangana',
      phoneVerified: true,
      businessProfile: {
        create: {
          businessName: 'Sri Sai Electricals',
          businessCategory: 'Electrical Services',
          city: 'Hyderabad',
          state: 'Telangana',
          address: '12-34, MG Road, Hyderabad',
          employerDesignation: 'Owner',
        },
      },
    },
  });

  console.log(`Seeded worker user ${worker.phoneNumber} and employer user ${employer.phoneNumber}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
