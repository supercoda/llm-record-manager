# LLM Record Manager

## Getting Started

1. Create `.env` file at the root of the project by copying `.env.example`
```bash
cp .env.example .env 
```

2. Update the content of the `.env` file to change the `LLM_PROVIDER`, `LLM_MODEL` and `LLM_API_KEY`. Or use `LLM_PROVIDER=mock` to use the MockProvider
3. Update the `DATABASE_URL` with the right value. Or use the committed `local.db` by setting `DATABASE_URL=file:local.db`
4. Run the following:
```bash
## install dependencies
npm install
# or
pnpm install 

## build
next build
# or
npm run build
# or
pnpm run build

## start
next start
# or
npm run start
# or
pnpm run start
```
5. To run test:
```bash
npm test 
# or
pnpm test
```
6. To run the development server:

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

More explanation and consideration can be found at [diary](diary.md).