import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CountryStudio } from "@/components/CountryStudio";
import { ALL_COUNTRIES } from "@/lib/countries";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar showQuickJump={true} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 pt-5 pb-24 sm:px-6 sm:pt-8 sm:pb-16 lg:px-8">
        <Suspense fallback={null}>
          <CountryStudio countries={ALL_COUNTRIES} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
