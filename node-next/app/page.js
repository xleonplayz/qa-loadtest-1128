// Rendered on every request: a small catalogue computed from the request, about 6 KB of HTML.
export const dynamic = "force-dynamic";

function items(seed) {
  const out = [];
  let x = seed;
  for (let i = 0; i < 60; i++) {
    x = (x * 1103515245 + 12345) % 2147483648;
    out.push({ id: i, name: "item-" + (x % 100000), price: (x % 9000) / 100 });
  }
  return out;
}

export default async function Page({ searchParams }) {
  const sp = await searchParams;
  const seed = Number(sp?.s) || Math.floor(Math.random() * 1e9);
  const list = items(seed);
  const total = list.reduce((a, b) => a + b.price, 0);
  return (
    <main>
      <h1>lt-node-next</h1>
      <p id="marker">loadtest-ok seed {seed} total {total.toFixed(2)}</p>
      <ul>{list.map((r) => (<li key={r.id}>{r.name} costs {r.price.toFixed(2)}</li>))}</ul>
    </main>
  );
}
