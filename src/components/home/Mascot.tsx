import React from "react";

// Me, drawn small: the figure that runs along the reading line, pushes the nav marker and pulls the theme curtain. Legs and arms are separate
// parts so the stylesheet can swing them while the page is moving.
export default function Mascot() {
  return (
    <svg className="mascot" viewBox="6 0 32 60" aria-hidden="true">
      <ellipse className="mascot-shade" cx="22" cy="57.5" rx="10" ry="1.8" />
      {/* Things he holds or does in each section. All hidden until the stylesheet calls for one. */}
      <g className="prop prop-balls">
        <circle className="ball ball-a" cx="11" cy="11" r="2.3" fill="#c8f53b" stroke="#0a0a0a" strokeWidth="0.9" />
        <circle className="ball ball-b" cx="22.5" cy="5" r="2.3" fill="#fff" stroke="#0a0a0a" strokeWidth="0.9" />
        <circle className="ball ball-c" cx="34" cy="11" r="2.3" fill="#17a096" stroke="#0a0a0a" strokeWidth="0.9" />
      </g>
      <g className="prop prop-zzz" fill="#c8f53b" stroke="#0a0a0a" strokeWidth="0.7" paintOrder="stroke" fontFamily="Unbounded, system-ui, sans-serif" fontWeight="600">
        <text className="zed zed-a" x="34" y="20" fontSize="6">z</text>
        <text className="zed zed-b" x="39" y="14" fontSize="8">z</text>
        <text className="zed zed-c" x="45" y="8" fontSize="10">z</text>
      </g>
      <g className="mascot-arm mascot-b">
        <path d="M17 28v9" stroke="#0c6f67" strokeWidth="4.6" strokeLinecap="round" />
        <circle cx="17" cy="38.5" r="2.5" fill="#c58e68" />
      </g>
      <g className="mascot-leg mascot-b">
        <path d="M20 41v10.5" stroke="#15151b" strokeWidth="5.4" strokeLinecap="round" />
        <path d="M17.6 52.4h6.6a2.3 2.3 0 0 1 2.3 2.3v1H17.6z" fill="#fff" stroke="#0a0a0a" strokeWidth="1" strokeLinejoin="round" />
      </g>
      <g className="mascot-body">
        <rect x="13.5" y="23.5" width="17" height="20" rx="6.5" fill="#12897f" />
        <path d="M22 24.5v8" stroke="#0c6f67" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M18.6 24.2 22 27l3.4-2.8" fill="none" stroke="#0c6f67" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="22.5" cy="13.5" r="10.2" fill="#c58e68" />
        <path d="M12.6 15.2c.3 6.2 4.4 9 9.9 9s9.7-2.8 9.9-9c-1.3 2.7-3.3 3.5-5.7 3.3-1.7-.2-2.8-.800-4.2-.800s-2.5.6-4.2.8c-2.4.2-4.4-.6-5.7-3.3z" fill="#17120e" />
        <path d="M19.4 19.3c1.9 1.9 5 1.9 6.9 0z" fill="#fff" />
        <path d="M11.8 13.4C10 5.6 15.6 0.8 22 1.6c2.6-1.8 7.4-1.2 9.6 1.6 2.8 3.4 2.4 7.4 1.2 10.2-.8-3-2.8-4.8-5.6-5.2-2.8 1.8-8 2.2-12.2 1.4-1.8 1-2.8 2.2-3.2 3.8z" fill="#17120e" />
        <ellipse className="mascot-eye" cx="19.2" cy="13.6" rx="1.25" ry="1.55" fill="#17120e" />
        <ellipse className="mascot-eye" cx="27" cy="13.6" rx="1.25" ry="1.55" fill="#17120e" />
        <path d="M17 10.7c1.4-.9 2.9-.9 4.2-.2M25 10.5c1.4-.7 2.9-.7 4.2.2" fill="none" stroke="#17120e" strokeWidth="1.3" strokeLinecap="round" />
        <g className="prop prop-ring" fill="none" stroke="#c8f53b" strokeWidth="1.5" strokeLinecap="round">
          <path d="M36 8.5a6 6 0 0 1 0 8" />
          <path d="M39 6a10 10 0 0 1 0 13" />
        </g>
        <g className="prop prop-book">
          <path d="M13 30.5l9 2 9-2v9l-9 2-9-2z" fill="#fff" stroke="#0a0a0a" strokeWidth="1" strokeLinejoin="round" />
          <path d="M22 32.5v9" stroke="#0a0a0a" strokeWidth="1" />
        </g>
        <g className="prop prop-gift">
          <rect x="14.5" y="31" width="15" height="11" rx="1.5" fill="#c8f53b" stroke="#0a0a0a" strokeWidth="1" />
          <path d="M22 31v11M14.5 35.5h15" stroke="#0a0a0a" strokeWidth="1.2" />
          <path d="M22 31c-2.5-3.5-6-2-4 0zM22 31c2.5-3.5 6-2 4 0z" fill="#fff" stroke="#0a0a0a" strokeWidth="0.9" strokeLinejoin="round" />
        </g>
      </g>
      <g className="mascot-leg mascot-a">
        <path d="M24.5 41v10.5" stroke="#22222b" strokeWidth="5.4" strokeLinecap="round" />
        <path d="M22.1 52.4h6.6a2.3 2.3 0 0 1 2.3 2.3v1H22.1z" fill="#fff" stroke="#0a0a0a" strokeWidth="1" strokeLinejoin="round" />
      </g>
      <g className="mascot-arm mascot-a">
        <path d="M27.5 28v9" stroke="#17a096" strokeWidth="4.6" strokeLinecap="round" />
        <circle cx="27.5" cy="38.5" r="2.5" fill="#c58e68" />
        <rect className="prop prop-phone" x="25" y="35.5" width="5" height="8.5" rx="1.4" fill="#0a0a0a" stroke="#fff" strokeWidth="0.8" />
        <g className="prop prop-hammer">
          <path d="M27.5 38.5v9" stroke="#8a5a2b" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="23" y="46" width="9" height="4.6" rx="1" fill="#565656" stroke="#0a0a0a" strokeWidth="0.8" />
        </g>
      </g>
    </svg>
  );
}

