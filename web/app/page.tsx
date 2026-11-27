import AllCurrencies from "@/components/AllCurrencies";
import Converter from "@/components/Converter";
import GoldChart from "@/components/GoldChart";
import Header from "@/components/Header";
import MonthlyTable from "@/components/MonthlyTable";
import RatesSection from "@/components/RatesSection";
import VolatilityHeatmap from "@/components/VolatilityHeatmap";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Converter />

        <div className="border-t border-paper-line dark:border-ink-line">
          <RatesSection />
        </div>

        <section className="mx-auto max-w-6xl px-5 pb-4 md:px-8">
          <VolatilityHeatmap />
        </section>

        <section className="mx-auto grid max-w-6xl items-start gap-4 px-5 pb-4 md:px-8 lg:grid-cols-2">
          <MonthlyTable />
          <AllCurrencies />
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-16 md:px-8">
          <GoldChart />
        </section>
      </main>

      <footer className="border-t border-paper-line dark:border-ink-line">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-5 py-8 text-sm text-mist md:px-8">
          <p>
            Data from the{" "}
            <a href="https://api.nbp.pl" className="underline underline-offset-4 hover:text-ink dark:hover:text-paper">
              NBP Web API
            </a>
            , updated after NBP publishes table A on working days.
          </p>
          <p>
            Built by Yaren Atıcı.{" "}
            <a href="https://github.com/yaren-atici/pln-fx-lakehouse" className="underline underline-offset-4 hover:text-ink dark:hover:text-paper">
              Source code
            </a>
          </p>
        </div>
      </footer>
    </>
  );
}
