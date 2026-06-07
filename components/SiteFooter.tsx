import Link from "next/link";
import { Clock, MapPin, Phone, RefreshCcw, Truck } from "lucide-react";

const footerItems = [
  {
    title: "Контакты",
    text: "+993 61 078859\nInstagram: @elite_cosmetic_shop",
    icon: Phone,
  },
  {
    title: "Режим работы",
    text: "Пн-Сб: 10:00-20:00\nВс: 11:00-18:00",
    icon: Clock,
  },
  {
    title: "Доставка",
    text: "Курьер по городу и самовывоз. Оплата при получении.",
    icon: Truck,
  },
  {
    title: "Возврат",
    text: "Возврат возможен для нераспечатанных товаров в день получения.",
    icon: RefreshCcw,
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-beauty-line bg-beauty-surface/70 px-4 py-8 text-beauty-graphite sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-7 lg:grid-cols-[1.1fr_2fr]">
        <div>
          <Link
            href="/"
            className="font-display text-3xl leading-none text-beauty-plum"
          >
            Elite Cosmetic
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-6 text-beauty-muted">
            Селективная и корейская косметика с оплатой при получении.
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm text-beauty-muted">
            <MapPin size={17} className="text-beauty-primaryDeep" />
            Ашхабад, Туркменистан
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {footerItems.map((item) => {
            const Icon = item.icon;

            return (
              <section key={item.title} className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-beauty-plum">
                  <Icon size={17} className="text-beauty-primaryDeep" />
                  {item.title}
                </div>
                <p className="whitespace-pre-line text-sm leading-6 text-beauty-muted">
                  {item.text}
                </p>
              </section>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
