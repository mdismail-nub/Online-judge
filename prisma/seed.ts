import 'dotenv/config';
import { PrismaClient, RoleName } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function hashPassword(plain: string): Promise<string> {
  return argon2.hash(plain, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
  });
}

async function upsertUserWithRoles(input: {
  username: string;
  email: string;
  fullName: string;
  password: string;
  roles: RoleName[];
  country?: string;
  university?: string;
  bio?: string;
}) {
  const passwordHash = await hashPassword(input.password);
  const existing = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: {
        fullName: input.fullName,
        country: input.country ?? existing.country,
        university: input.university ?? existing.university,
        bio: input.bio ?? existing.bio,
        isActive: true,
      },
    });
    for (const role of input.roles) {
      await prisma.userRole.upsert({
        where: { userId_role: { userId: existing.id, role } },
        create: { userId: existing.id, role },
        update: {},
      });
    }
    await prisma.userSettings.upsert({
      where: { userId: existing.id },
      create: { userId: existing.id },
      update: {},
    });
    return existing.id;
  }

  const created = await prisma.user.create({
    data: {
      username: input.username,
      email: input.email.toLowerCase(),
      passwordHash,
      fullName: input.fullName,
      country: input.country ?? null,
      university: input.university ?? null,
      bio: input.bio ?? null,
      isActive: true,
      roles: {
        create: input.roles.map((role) => ({ role })),
      },
      settings: {
        create: {
          preferredLanguage: 'en',
          editorTheme: 'vs',
          editorFontSize: 14,
          preferredProgrammingLanguage: 'cpp17',
          emailContestReminders: true,
          emailProductUpdates: false,
        },
      },
    },
  });

  return created.id;
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is required to run prisma/seed.ts.');
    process.exit(1);
  }

  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 12) {
    console.error(
      'Set SEED_ADMIN_PASSWORD (min 12 chars) in your environment before running the seed script.'
    );
    process.exit(1);
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@competitivecoders.local';
  const adminUsername = process.env.SEED_ADMIN_USERNAME ?? 'cc_admin';

  await upsertUserWithRoles({
    username: adminUsername,
    email: adminEmail,
    fullName: 'Platform Administrator',
    password: adminPassword,
    roles: [RoleName.ADMIN, RoleName.STUDENT],
    country: 'Bangladesh',
    university: 'Competitive Coders Core',
    bio: 'Platform operations and contest oversight administrator.',
  });

  const samplePassword = process.env.SEED_SAMPLE_PASSWORD;
  if (samplePassword && samplePassword.length >= 8) {
    await upsertUserWithRoles({
      username: 'instructor_demo',
      email: 'instructor@competitivecoders.local',
      fullName: 'Dr. Anisur Rahman',
      password: samplePassword,
      roles: [RoleName.INSTRUCTOR, RoleName.PROBLEM_SETTER, RoleName.STUDENT],
      country: 'Bangladesh',
      university: 'University Algorithm Lab',
      bio: 'Algorithms instructor and problem curator.',
    });

    await upsertUserWithRoles({
      username: 'student_demo',
      email: 'student@competitivecoders.local',
      fullName: 'Nadia Karim',
      password: samplePassword,
      roles: [RoleName.STUDENT],
      country: 'Bangladesh',
      university: 'Dhaka CS Club',
      bio: 'Competitive programming participant.',
    });
  } else {
    console.log(
      'SEED_SAMPLE_PASSWORD not provided; seeded admin account only. Provide SEED_SAMPLE_PASSWORD (min 8 chars) to also seed sample instructor/student accounts.'
    );
  }

  console.log('Competitive Coders Phase 2 seed completed.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
