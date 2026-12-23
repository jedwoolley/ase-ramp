(() => {
  if (location.hostname.toLowerCase() !== "www.skywestonline.com" ||
      !location.pathname.toLowerCase().endsWith("/flightscreen/turnschedule.aspx")) {
    throw new Error("Open the SkyWest Turn Schedule in Safari first.");
  }
  const required = ["Flight In","Origin","ETA Time","Pax In","Gate","Tail #","Flight Out","Dest","ETD Time","Pax Out"];
  const optional = ["Sort Time","Airline","Carrier","Marketing Carrier","Airline Code","Carrier Code","Airline In","Carrier In","Inbound Airline","Inbound Carrier","Airline Out","Carrier Out","Outbound Airline","Outbound Carrier"];
  const norm = s => String(s || "").trim().toLowerCase().replace(/\s+/g," ");
  const clean = c => String(c?.innerText || "").replace(/[\t\r\n]+/g," ").trim();
  for (const table of document.querySelectorAll("table")) {
    if (!table.getClientRects().length) continue;
    const rows = Array.from(table.rows).filter(r => r.getClientRects().length);
    for (let i = 0; i < rows.length; i++) {
      const head = Array.from(rows[i].cells,clean).map(norm);
      if (!required.every(n => head.includes(norm(n)))) continue;
      const names = [...required,...optional.filter(n => head.includes(norm(n)))];
      const idx = names.map(n => head.indexOf(norm(n)));
      const data = rows.slice(i+1).map(r => {
        const cells = Array.from(r.cells);
        return idx.map(n => clean(cells[n]));
      }).filter(r => r[0] || r[6]);
      if (!data.length) continue;
      const quote = s => '"' + s.replace(/"/g,'""') + '"';
      completion([names,...data].map(r => r.map(quote).join("\t")).join("\n"));
      return;
    }
  }
  throw new Error("No visible turn schedule table matched. Open the ASE schedule and try again, or use the official Excel export.");
})();