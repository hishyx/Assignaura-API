-- CreateTable
CREATE TABLE "AccountCenter" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "AccountCenter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AccountCenterAccount" (
    "id" TEXT NOT NULL,
    "accountCenterId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "AccountCenterAccount_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AccountCenterAccount_accountCenterId_userId_key" ON "AccountCenterAccount"("accountCenterId", "userId");

-- AddForeignKey
ALTER TABLE "AccountCenter" ADD CONSTRAINT "AccountCenter_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccountCenterAccount" ADD CONSTRAINT "AccountCenterAccount_accountCenterId_fkey" FOREIGN KEY ("accountCenterId") REFERENCES "AccountCenter"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccountCenterAccount" ADD CONSTRAINT "AccountCenterAccount_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
