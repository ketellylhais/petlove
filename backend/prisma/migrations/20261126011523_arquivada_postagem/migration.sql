-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Postagem" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "legenda" TEXT,
    "midiaUrl" TEXT NOT NULL,
    "tipoMidia" TEXT NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "arquivada" BOOLEAN NOT NULL DEFAULT false,
    "petId" INTEGER NOT NULL,
    CONSTRAINT "Postagem_petId_fkey" FOREIGN KEY ("petId") REFERENCES "Pet" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Postagem" ("criadoEm", "id", "legenda", "midiaUrl", "petId", "tipoMidia") SELECT "criadoEm", "id", "legenda", "midiaUrl", "petId", "tipoMidia" FROM "Postagem";
DROP TABLE "Postagem";
ALTER TABLE "new_Postagem" RENAME TO "Postagem";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
