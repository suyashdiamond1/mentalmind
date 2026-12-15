import { memo } from 'react';
import type { Practice } from './LinePrint';
import s from './flight.module.css';

// Keep the folds on a common set of hinges. All motion is native SVG/CSS.
function Crane() {
  return (
    <g className={s.crane}>
      <g className={s.farWing}>
        <path d="M196 278 333 33 328 279Z" fill="url(#mm-jade)" />
        <path d="M333 33 278 254 329 279Z" fill="url(#mm-fold)" />
        <path d="M333 33 296 242 313 243Z" fill="#eef6ce" opacity=".46" />
        <path d="M333 33 274 175 200 271Z" fill="#c6e6c8" opacity=".4" />
      </g>
      <path d="M42 250 250 243 279 341Z" fill="url(#mm-jade)" />
      <path d="M42 250 259 279 279 341Z" fill="#196752" />
      <path d="M42 250 245 265 250 277Z" fill="#e0eec6" opacity=".82" />
      <path d="M209 275 280 198 344 262 278 347Z" fill="url(#mm-fold)" />
      <path d="M280 198 344 262 278 347Z" fill="#a8d598" />
      <path d="M280 198 309 287 278 347Z" fill="#74b692" />
      <path d="M279 347 339 239 463 147 374 289Z" fill="url(#mm-jade)" />
      <path d="M279 347 463 147 374 289Z" fill="url(#mm-deep)" />
      <path d="M327 281 463 147 339 239Z" fill="#c3e2b8" opacity=".7" />
      <path d="M463 147 514 207 445 176Z" fill="#154f42" />
      <path d="M463 147 514 207 455 166Z" fill="#6ead87" />
      <path d="M219 302 348 256 279 347Z" fill="#073e36" />
      <g className={s.wing}>
        <path d="M57 65 303 245 347 256 221 304Z" fill="url(#mm-mint)" />
        <path d="M57 65 347 256 267 269Z" fill="url(#mm-light)" />
        <path d="M57 65 222 304 268 269Z" fill="url(#mm-jade)" />
        <path d="M57 65 269 268 226 295Z" fill="#bde2b7" opacity=".68" />
        <path d="M57 65 246 277 221 304Z" fill="#1c715a" opacity=".66" />
        <path d="M221 304 266 268 347 256Z" fill="#165642" />
        <path d="M57 65 267 269 347 256" stroke="#fffadf" strokeWidth="1.1" opacity=".67" />
        <path d="M57 65 347 256 221 304Z" fill="url(#mm-paper)" opacity=".46" />
      </g>
      <path d="M221 304 347 256 279 347Z" fill="url(#mm-deep)" />
      <path d="M221 304 347 256 267 287Z" fill="#fffdee" opacity=".71" />
      <path d="M221 304 266 289 279 347Z" fill="#183f35" opacity=".45" />
      <path d="M347 256 279 347 318 278Z" fill="#99cea3" />
    </g>
  );
}

function Boat() {
  return (
    <g className={s.boat}>
      <path d="M84 243 259 269 477 192 337 307Z" fill="#244e58" />
      <path d="M155 274 250 89 363 264Z" fill="#e1eade" />
      <path d="M155 274 250 89 274 271Z" fill="#a5d1c4" />
      <path d="M250 89 363 264 274 271Z" fill="url(#mm-light)" />
      <path d="M84 243 282 277 477 192 386 327 176 349Z" fill="url(#mm-sea)" />
      <path d="M84 243 282 277 386 327Z" fill="#488599" />
      <path d="M84 243 176 349 386 327Z" fill="url(#mm-sea)" />
      <path d="M477 192 176 349 386 327Z" fill="#255564" />
      <path d="M477 192 282 277 176 349Z" fill="#87babd" />
      <path d="M84 243 282 277 477 192" stroke="#f9f8de" strokeWidth="2" />
      <path
        d="M84 243 168 257 250 89 350 241 477 192 386 327 176 349Z"
        fill="url(#mm-paper)"
        opacity=".4"
      />
    </g>
  );
}

function Plane() {
  return (
    <g className={s.plane}>
      <path d="M26 203 501 124 200 264Z" fill="url(#mm-peach)" />
      <path d="M200 264 501 124 215 364Z" fill="#994925" />
      <path d="M215 364 237 281 501 124Z" fill="#c56239" />
      <path d="M237 281 501 124 343 390Z" fill="url(#mm-peach)" />
      <path d="M237 281 501 124 275 288Z" fill="#f9d698" />
      <path
        d="M26 203 501 124 343 390 237 281 215 364 200 264Z"
        fill="url(#mm-paper)"
        opacity=".48"
      />
    </g>
  );
}
const washes = [
  ['jade', '#b8dcb4', '#429e7e', '#195343'],
  ['deep', '#72c1a4', '#277c67', '#104539'],
  ['fold', '#eef5d5', '#a6d3a6', '#3b9873'],
  ['mint', '#dcf1cd', '#9fd3a8', '#78b68d'],
  ['light', '#e5f2c6', '#b5dfa4', '#69ba94'],
  ['sea', '#c0dee2', '#6da9bd', '#245a70'],
  ['peach', '#ffe0a7', '#f9ae6e', '#e06b3b'],
] as const;
const forms = { breathe: Crane, ground: Boat, focus: Plane };

export default memo(function PaperFlight({ mode }: { mode: Practice }) {
  const Figure = forms[mode];
  return (
    <svg viewBox="0 0 560 472" aria-hidden="true" className={s.sky} fill="none">
      <defs>
        {washes.map(([id, light, medium, dark]) => (
          <linearGradient key={id} id={'mm-' + id} x1=".1" y1="0" x2=".77" y2="1">
            <stop stopColor={light} />
            <stop offset=".56" stopColor={medium} />
            <stop offset="1" stopColor={dark} />
          </linearGradient>
        ))}
        <linearGradient id="mm-air">
          <stop stopColor="currentColor" stopOpacity="0" />
          <stop offset=".3" stopColor="currentColor" />
          <stop offset=".7" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="mm-shade">
          <stop stopColor="#1d624f" stopOpacity=".19" />
          <stop offset="1" stopColor="#2d6a4d" stopOpacity="0" />
        </radialGradient>
        <pattern id="mm-paper" width="9" height="13" patternUnits="userSpaceOnUse">
          <path d="M0 2h1m4 3h2M1 9h2m3 2h1" stroke="white" opacity=".47" />
          <path d="M6 1h1M0 5h1m3 3h1m2 4h1" stroke="#293f32" opacity=".34" />
        </pattern>
        <path id="mm-glint" d="M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10Z" />
      </defs>
      <g className={s.current} stroke="url(#mm-air)" strokeWidth="1.04">
        {Array.from({ length: 9 }, (_, i) => (
          <path
            key={i}
            d={`M-15 ${327 + i * 9} C124 ${113 + i * 22} 328 ${565 - i * 21} 581 ${197 + i * 16}`}
          />
        ))}
      </g>
      <ellipse cx="272" cy="412" rx="145" ry="14" fill="url(#mm-shade)" className={s.shade} />
      <g className={s.lights}>
        <use href="#mm-glint" x="125" y="326" />
        <use href="#mm-glint" x="392" y="109" />
        <use href="#mm-glint" x="428" y="323" />
        <circle cx="142" cy="341" r="3" />
        <circle cx="221" cy="88" r="4" />
        <circle cx="448" cy="307" r="3" />
      </g>
      <g key={mode} className={s.entry}>
        <Figure />
      </g>
    </svg>
  );
});
