# Old World Campaign Manager

Eerste mobiele webapp-basis (PWA) voor de narratieve Warhammer: The Old World-campagne.

## Benodigd
- Node.js 20 of nieuwer
- Een Supabase-project (gratis startniveau is voldoende voor ontwikkeling)

## Lokaal starten
1. Pak het ZIP-bestand uit.
2. Installeer Node.js.
3. Open een terminal in deze map.
4. Voer `npm install` uit.
5. Kopieer `.env.example` naar `.env.local`.
6. Vul `VITE_SUPABASE_URL` en `VITE_SUPABASE_ANON_KEY` in vanuit Project Settings → API in Supabase.
7. Voer `supabase/schema.sql` uit in de SQL Editor van Supabase.
8. Start met `npm run dev`.

Zonder Supabase-gegevens start de app in previewmodus. De interface is dan zichtbaar, maar accounts en gedeelde opslag zijn niet actief.

## Wat zit erin
- Mobielgerichte React/Vite-interface met PWA-manifest.
- Eerste login-/registratie-interface via Supabase Auth zodra configuratie aanwezig is.
- Hoofdnavigatie, spelersoverzicht, Army Manager-slots, Map Builder-schets en Campaign Rules-scherm.
- Supabase-databaseschema voor profielen, campagnes, leden, regels, onveranderlijke legerentries en kaartontwerpen.
- Row Level Security-basisbeleid.

## Belangrijke vervolgstappen vóór echt gebruik
Dit is een startproject, geen reeds gehoste of productieklare app. Voor live gebruik moeten onder meer:
- uitnodigingen en beheer van precies vijf campagneleden worden gebouwd;
- campaign/member onboarding en campagne-aanmaak worden aangesloten;
- alle schermen aan de database worden gekoppeld (de regels en campagne-invoer zijn nu nog preview-state);
- bestandsopslag en PDF/TXT-import worden geïmplementeerd;
- map-editor en publicatie-/snapshotlogica worden gebouwd;
- wachtwoordherstel, e-mailbevestiging, back-ups en productie-RLS-beleid worden getest;
- HTTPS-hosting en PWA-iconen worden ingesteld.

## Veiligheid
De Supabase `anon` key mag in de browserconfiguratie staan; gebruik nooit de `service_role` key in de frontend. Controleer en test alle RLS policies vóór productie.
