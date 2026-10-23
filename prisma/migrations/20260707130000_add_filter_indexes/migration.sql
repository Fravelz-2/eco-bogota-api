-- CreateIndex
CREATE INDEX "Report_status_idx" ON "Report"("status");

-- CreateIndex
CREATE INDEX "Report_createdAt_idx" ON "Report"("createdAt");

-- CreateIndex
CREATE INDEX "RecyclerProfile_status_idx" ON "RecyclerProfile"("status");

-- CreateIndex
CREATE INDEX "Classification_userId_idx" ON "Classification"("userId");

-- CreateIndex
CREATE INDEX "Classification_createdAt_idx" ON "Classification"("createdAt");
