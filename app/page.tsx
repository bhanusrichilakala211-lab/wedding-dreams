import Link from "next/link";
const steps = [
  ["Name your dreams", "A honeymoon in Kerala, a first home, a down payment on a car. Add a photo and a target for each."],
  ["Share one link or QR code", "Print it on the invitation. Guests open your page on their phone, no sign-up needed."],
  ["Guests give what they choose", "UPI, cards or netbanking. Contributions go to your own verified account through Razorpay Route."],
];
export default function Landing() {
  return (
    <main>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-display text-2xl">Wedding Dreams</span>
        <nav className="flex gap-3"><Link href="/login" className="btn-quiet">Log in</Link><Link href="/register" className="btn-gold hidden sm:inline-flex">Get started</Link></nav>
      </header>
      <section className="mx-auto max-w-6xl px-6 pb-20 pt-14 md:pt-24">
        <h1 className="rise max-w-3xl text-5xl leading-[1.05] md:text-7xl">Gift their dreams, <em className="text-gold-deep">not just things.</em></h1>
        <p className="rise mt-6 max-w-xl text-lg text-stone" style={{ animationDelay: ".15s" }}>
          Skip the fifth photo frame. Tell your guests what you are really building together, and let them help you get there.
        </p>
        <div className="rise mt-10 flex flex-wrap gap-4" style={{ animationDelay: ".3s" }}>
          <Link href="/register" className="btn-gold">Create your wedding page</Link>
          <a href="#how" className="btn-quiet">See how it works</a>
        </div>
      </section>
      <section id="how" className="bg-blush/40 py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-3">
          {steps.map(([t, d], i) => (
            <div key={t}><span className="font-display text-4xl text-gold-deep">{i + 1}</span><h2 className="mt-2 text-2xl">{t}</h2><p className="mt-2 text-stone">{d}</p></div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-6 py-20 text-center">
        <h2 className="text-4xl">Free for couples</h2>
        <p className="mt-4 text-stone">No platform fee. Guests pay exactly the amount they choose. Standard Razorpay payment charges are deducted from your payout and shown before anyone pays.</p>
      </section>
    </main>
  );
}
