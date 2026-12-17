import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Award, Truck, Check, ArrowRight, Zap, Activity } from 'lucide-react';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-16 pb-20">
      {/* Editorial Hero */}
      <section className="bg-onyx text-white py-20 border-b border-onyx-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-onyx-card border border-lime-primary/40 font-mono text-xs text-lime-primary">
            <ShieldCheck className="w-4 h-4" />
            <span>OUR STORY</span>
          </div>

          <h1 className="font-sans font-black text-4xl sm:text-6xl uppercase tracking-tighter max-w-3xl leading-[0.95]">
            We Bring Science and Sport Together.
          </h1>

          <p className="font-sans text-base text-surface-border max-w-2xl leading-relaxed">
            Kinetic Lab started in Austin, Texas with one simple promise: no secret blends, no tiny amounts just for show, and no cutting corners on clothes. Every product we make must have a clear benefit for your body.
          </p>
        </div>
      </section>

      {/* The Scientific Council & Standard */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <Breadcrumbs items={[{ label: 'Our Story' }]} />

        {/* 3 Pillars */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-surface-card p-8 rounded-lg border border-surface-border space-y-4 shadow-sm">
            <span className="font-mono text-xs uppercase font-black text-lime-dim bg-lime-light px-2.5 py-1 rounded">
              POINT 1
            </span>
            <h3 className="font-sans font-black text-xl uppercase tracking-tight text-onyx">
              ISO-17025 Testing
            </h3>
            <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
              We hold every batch until independent HPLC tests confirm that the amount of each active ingredient is within ±1.5% of what the label says. We publish the results of heavy metal and germ tests for every batch.
            </p>
          </div>

          <div className="bg-surface-card p-8 rounded-lg border border-surface-border space-y-4 shadow-sm">
            <span className="font-mono text-xs uppercase font-black text-lime-dim bg-lime-light px-2.5 py-1 rounded">
              POINT 2
            </span>
            <h3 className="font-sans font-black text-xl uppercase tracking-tight text-onyx">
              Informed-Sport Drug Testing
            </h3>
            <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
              We make products for Olympians, CrossFit Games athletes, and military athletes. LGC Group checks our products to make sure they have no banned substances and certifies them through Informed-Sport.
            </p>
          </div>

          <div className="bg-surface-card p-8 rounded-lg border border-surface-border space-y-4 shadow-sm">
            <span className="font-mono text-xs uppercase font-black text-lime-dim bg-lime-light px-2.5 py-1 rounded">
              POINT 3
            </span>
            <h3 className="font-sans font-black text-xl uppercase tracking-tight text-onyx">
              Austin Shipping Center
            </h3>
            <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
              Our 45,000 sq ft facility in Austin, TX keeps products at the right temperature and ships orders in a carbon-neutral way to gyms and athletes around the world.
            </p>
          </div>
        </section>

        {/* Dynamic Service Provider Architecture Overview */}
        <section className="bg-onyx text-white p-8 md:p-12 rounded-lg border border-onyx-border space-y-6">
          <div className="space-y-2">
            <span className="font-mono text-xs uppercase font-bold text-lime-primary">
              HOW OUR STORE WORKS
            </span>
            <h2 className="font-sans font-black text-3xl uppercase tracking-tight">
              How We Keep the Store Up to Date
            </h2>
            <p className="font-sans text-sm text-surface-border max-w-2xl leading-relaxed">
              Our online store gets its information from one central system. Product details, live stock counts, HPLC batch certificates, and product updates appear here as soon as they change.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 font-mono text-xs">
            <div className="p-4 rounded bg-onyx-card border border-onyx-border space-y-1">
              <span className="text-lime-primary font-bold block">01 / Live Updates</span>
              <span className="text-surface-border">No fixed catalog. All product details update live.</span>
            </div>
            <div className="p-4 rounded bg-onyx-card border border-onyx-border space-y-1">
              <span className="text-lime-primary font-bold block">02 / One System for All Products</span>
              <span className="text-surface-border">We use one setup for supplements, clothes, and steel.</span>
            </div>
            <div className="p-4 rounded bg-onyx-card border border-onyx-border space-y-1">
              <span className="text-lime-primary font-bold block">03 / Temperature Tracking</span>
              <span className="text-surface-border">We get temperature updates from the carrier for each shipment.</span>
            </div>
            <div className="p-4 rounded bg-onyx-card border border-onyx-border space-y-1">
              <span className="text-lime-primary font-bold block">04 / Always Open</span>
              <span className="text-surface-border">Catalog changes show up here right away, without updating the site.</span>
            </div>
          </div>
        </section>

        {/* CTA */}
        <div className="text-center space-y-4 pt-6">
          <h3 className="font-sans font-black text-2xl uppercase text-onyx">
            Ready to Get Started?
          </h3>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 bg-lime-primary text-onyx hover:bg-lime-hover px-8 py-3.5 rounded font-mono text-xs uppercase font-black tracking-wider transition-colors"
          >
            <span>Shop All Products</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

