export default function Preloader() {
  return (
    <>
      <div className="loader">
        <div className="inner one"></div>
        <div className="inner two"></div>
        <div className="inner three"></div>
      </div>
    </>
  );
}

import React from "react";

export function Preloader2() {
  return (
    <div className="loading">
      <div className="loading-text">
        <span className="loading-text-words">Loading</span>
        {/* <span className="loading-text-words"></span>
        <span className="loading-text-words"></span>
        <span className="loading-text-words"></span>
        <span className="loading-text-words"></span>
        <span className="loading-text-words"></span>
        <span className="loading-text-words"></span>
        <span className="loading-text-words"></span>
        <span className="loading-text-words"></span>
        <span className="loading-text-words"></span>
        <span className="loading-text-words"></span>
        <span className="loading-text-words"></span>
        <span className="loading-text-words"></span>
        <span className="loading-text-words"></span> */}
      </div>
    </div>
  );
}
