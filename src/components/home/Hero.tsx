import React from "react";
import { SYSTEMS, type Kind } from "./flows";

// The first screen: the motto at full size, the person saying it, and a few of the agents
// he builds leaning in around the photo. The numbers are counted from the systems below.

const roles = SYSTEMS.flatMap((system) => system.roles.map((role) => ({ ...role, system: system.name })));
const withAgents = SYSTEMS.filter((system) => system.roles.length).length;
const runnable = SYSTEMS.filter((system) => system.flow && system.roles.length).length;
// One of each kind, so the three shapes are introduced before the visitor meets them below.
const pick = (kind: Kind, name: string) => roles.find((role) => role.kind === kind && role.name === name) ?? roles.find((role) => role.kind === kind)!;
const samples = [pick("lead", "Remake planner"), pick("checker", "Critic"), pick("agent", "Copywriter")];

export default function Hero({ photo }: { photo: string }) {
  return (
    <header id="top" className="v4-panel hero">
      <p className="hero-caps">
        <span>Product manager at Gushwork</span>
        <span>Bengaluru, India</span>
      </p>
      <h1 className="v4-headline hero-title">
        <span>I love</span>
        <span>building.</span>
      </h1>

      <div className="hero-art">
        <div className="hero-photo">
          <img src={photo} alt="Animesh Jhawar speaking at a table" />
        </div>
        <ul className="hero-cards" aria-hidden="true">
          {samples.map((role) => (
            <li key={role.kind} className="agent-card" data-kind={role.kind}>
              <span className="glyph" data-kind={role.kind} />
              <strong className="agent-card-name v4-display">{role.name}</strong>
              <span className="agent-card-foot">{role.job}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="hero-foot">
        <p className="v4-lede">
          I'm Animesh. I build AI agents that do real marketing and sales work for small businesses, and a pharmacy counter of my own on the side.
        </p>
        <p className="v4-links">
          <a className="v4-link v4-link-solid" href="#agents">
            Meet the agents
          </a>
          <a className="v4-link" href="#contact">
            Say hello
          </a>
        </p>
        <dl className="hero-stats">
          <div>
            <dt className="v4-display">{roles.length}</dt>
            <dd>agent roles</dd>
          </div>
          <div>
            <dt className="v4-display">{withAgents}</dt>
            <dd>systems they work in</dd>
          </div>
          <div>
            <dt className="v4-display">{runnable}</dt>
            <dd>you can watch run</dd>
          </div>
        </dl>
      </div>
    </header>
  );
}
