-- AlterTable
ALTER TABLE "transactions" ADD COLUMN     "counterparty_name" TEXT,
ADD COLUMN     "counterparty_phone" TEXT,
ADD COLUMN     "source_app" TEXT;
