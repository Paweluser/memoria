import { AppLink } from "./components/AppLink";

export default function NotFound() {
  return (
    <main className="m-auto flex flex-col items-center justify-center p-4 text-center">
      <h1 className="font-(family-name:--julius) text-5xl font-bold tracking-widest md:text-7xl">
        404
      </h1>
      <p className="mt-4 md:text-xl">
        Nie znaleziono strony, której szukasz.
      </p>
      <div className="mt-8">
        <AppLink href="/">Wróć na stronę główną</AppLink>
      </div>
    </main>
  );
}
