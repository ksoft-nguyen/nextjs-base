This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


## Migrate database

#### Migration
```bash
cd src/app
```

Create new table
```bash
npx sequelize-cli migration:create --name create-landing-page-table
```

Check the migration status
```bash
npx sequelize-cli db:migrate:status
```

Run the migration
```bash
npx sequelize-cli db:migrate
```

Undo the migration
```bash
npx sequelize-cli db:migrate:undo
```

Undo the specific migration
```bash
npx sequelize-cli db:migrate:undo --name 20241204035826-..._table.js
```

#### Seeder

Create new seed
```bash
cd src/app && npx sequelize-cli seed:generate --name landing-page-seed
```

Run all seed file
```bash
npx sequelize-cli db:seed:all
```

Run the specific seed file
```bash
npx sequelize-cli db:seed --seed 20241118050914-..._table.js
```

Undo the specific seed file
```bash
npx sequelize-cli db:seed:undo --seed 20241118050914-..._table.js
```

## Advanced search
#### limit

- `/api/users?limit=3`
- **The resulting query =** `Users.findAll({ limit: 3 })`

**For unlimited**

- `/api/users?limit=unlimited`

---

#### orderBy

- `/api/users?orderBy=name,asc`
- **The resulting query =** `Users.findAll({ order: [['name', 'asc']])`
- **The MySQL query =** `SELECT * FROM users ORDER BY name ASC`

You can sort by multiple columns:

- `/api/users?orderBy=name,asc|age,desc|...`
- **The resulting query =** `Users.findAll({ order: [['name', 'asc'], ['age', 'desc]] })`
- **The MySQL query =** `SELECT * FROM users ORDER BY name ASC, age DESC`

---

#### page

- `/api/users?page=2&limit=10`
- **The resulting query =** `Users.findAll({ offest: 2 - 1 * {limit} })`
- **The MySQL query =** `SELECT * FROM users LIMIT 10 OFFSET (2-1) * 10`

---

## Where queries

- `/api/users?name=galloptech`
- **The resulting query =** `Users.findAll({ where: { name: 'galloptech' }})`
- **The MySQL query =** `SELECT * FROM users WHERE name = 'galloptech'`

---

- `/api/users?name!=galloptech`
- **The resulting query =** `Users.findAll({ where: { name: { [Op.ne]: 'galloptech' }})`
- **The MySQL query =** `SELECT * FROM users WHERE name != 'galloptech'`

---

- `/api/users?name=*se`
- **The resulting query =** `Users.findAll({ where: { name: { [Op.like]: '%se' }})`
- **The MySQL query =** `SELECT * FROM users WHERE name LIKE '%se'`

---

- `/api/users?name=se*`
- **The resulting query =** `Users.findAll({ where: { name: { [Op.like]: 'se%' }})`
- **The MySQL query =** `SELECT * FROM users WHERE name LIKE 'se%'`

---

- `/api/users?name=*se*`
- **The resulting query =** `Users.findAll({ where: { name: { [Op.like]: '%se%' }})`
- **The MySQL query =** `SELECT * FROM users WHERE name LIKE '%se%'`

---

- `/api/users?age[lt]=18`
- **The resulting query =** `Users.findAll({ where: { age: { [Op.lt]: 18 }})`
- **The MySQL query =** `SELECT * FROM users WHERE age < 18`

---

- `/api/users?ag[gt]=18`
- **The resulting query =** `Users.findAll({ where: { age: { [Op.gt]: 18 }})`
- **The MySQL query =** `SELECT * FROM users WHERE age > 18`

---

- `/api/users?age[lte]=18`
- **The resulting query =** `Users.findAll({ where: { age: { [Op.lte]: 18 }})`
- **The MySQL query =** `SELECT * FROM users WHERE age <= 18`

---

- `/api/users?age[gte]=18`
- **The resulting query =** `Users.findAll({ where: { age: { [Op.gte]: 18 }})`
- **The MySQL query =** `SELECT * FROM users WHERE age >= 18`

---

- `/api/users?age[]=[18,23]`
- **The resulting query =** `Users.findAll({ where: { age: { [Op.in]: [18,23] }})`
- **The MySQL query =** `SELECT * FROM users WHERE age in [18,23]`

---

- `/api/users?age[notin]=[18,23]`
- **The resulting query =** `Users.findAll({ where: { age: { [Op.notIn]: [18,23] }})`
- **The MySQL query =** `SELECT * FROM users WHERE age not in [18,23]`

---

- `/api/users?updatedAt=[null]`
- **The resulting query =** `Users.findAll({ where: { age: { [Op.is]: null }})`
- **The MySQL query =** `SELECT * FROM users WHERE age IS NULL`

---

- `/api/users?updatedAt!=[null]`
- **The resulting query =** `Users.findAll({ where: { age: { [Op.ne]: null }})`
- **The MySQL query =** `SELECT * FROM users WHERE age IS NOT NULL`

---

**For whereBetween:**

- `/api/users?age[gt]=10&age[lt]=20`
- **The resulting query** `Users.findAll({ where: { age: { [Op.gt]: 10, [Op.lt]: 20 }})`
- **The MySQL query =** `SELECT * FROM users WHERE age > 10 AND age < 20`

#### Include

- `/api/users?include=Projects`
- **The resulting query =** `Users.findAll({ include: [Projects]})`
- **The MySQL query =** `SELECT * FROM users LEFT JOIN projects on projects.userId = users.id`

---

- `/api/users?include=Projects,required|Profile`
- **The resulting query =** `Users.findAll({ include: [{ model: Project, required: true }, Profile ]})`
- **The MySQL query =** `SELECT * FROM users INNER JOIN projects on projects.userId = users.id LEFT JOIN profiles where profilers.userId = users.id`