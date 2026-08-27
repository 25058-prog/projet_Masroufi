import { PrismaClient, CategoryType } from '@prisma/client';

const prisma = new PrismaClient();

const defaultExpenseCategories: Array<{ name: string; icon: string; color: string }> = [
  { name: 'food', icon: 'utensils', color: '#F97316' },
  { name: 'transport', icon: 'car', color: '#0EA5E9' },
  { name: 'housing', icon: 'home', color: '#8B5CF6' },
  { name: 'shopping', icon: 'shopping-bag', color: '#EC4899' },
  { name: 'education', icon: 'book', color: '#2563EB' },
  { name: 'health', icon: 'heart', color: '#EF4444' },
  { name: 'bills', icon: 'file-text', color: '#F59E0B' },
  { name: 'entertainment', icon: 'film', color: '#A855F7' },
  { name: 'clothing', icon: 'shirt', color: '#14B8A6' },
  { name: 'travel', icon: 'plane', color: '#22C55E' },
  { name: 'maintenance', icon: 'wrench', color: '#64748B' },
  { name: 'other_expense', icon: 'more-horizontal', color: '#94A3B8' },
];

const defaultIncomeCategories: Array<{ name: string; icon: string; color: string }> = [
  { name: 'salary', icon: 'briefcase', color: '#16A34A' },
  { name: 'business', icon: 'store', color: '#0D9488' },
  { name: 'freelance', icon: 'laptop', color: '#0891B2' },
  { name: 'gift', icon: 'gift', color: '#DB2777' },
  { name: 'investment', icon: 'trending-up', color: '#65A30D' },
  { name: 'other_income', icon: 'more-horizontal', color: '#94A3B8' },
];

async function main() {
  for (const c of defaultExpenseCategories) {
    await prisma.category.upsert({
      where: { id: `default-expense-${c.name}` },
      update: {},
      create: {
        id: `default-expense-${c.name}`,
        name: c.name,
        type: CategoryType.expense,
        icon: c.icon,
        color: c.color,
        isDefault: true,
      },
    });
  }

  for (const c of defaultIncomeCategories) {
    await prisma.category.upsert({
      where: { id: `default-income-${c.name}` },
      update: {},
      create: {
        id: `default-income-${c.name}`,
        name: c.name,
        type: CategoryType.income,
        icon: c.icon,
        color: c.color,
        isDefault: true,
      },
    });
  }

  console.log('Seed complete: default categories created.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
