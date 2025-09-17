import ChladniPatternsVisualization from '@/components/ChladniPatternsVisualization';

export default function Home() {
  return (
    <div className="min-h-screen bg-claude-background flex">
      {/* Left Content Area */}
      <div className="flex-1 p-8 space-y-16 overflow-y-auto">
        
        {/* Section 1 - Hero */}
        <section className="max-w-4xl">
          <h1 className="text-6xl font-bold text-claude-primary mb-6">
            Chladni Patterns
          </h1>
          <h2 className="text-2xl text-claude-text-secondary mb-4">
            The Science of Sound and Vibration
          </h2>
          <p className="text-lg text-claude-text-muted leading-relaxed">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor 
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud 
            exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
          </p>
        </section>

        {/* Section 2 - History */}
        <section className="max-w-4xl">
          <h2 className="text-4xl font-bold text-claude-text-primary mb-4">
            Historical Discovery
          </h2>
          <h3 className="text-xl text-claude-primary mb-3">
            Ernst Chladni's Revolutionary Work
          </h3>
          <p className="text-lg text-claude-text-muted leading-relaxed mb-4">
            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore 
            eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, 
            sunt in culpa qui officia deserunt mollit anim id est laborum.
          </p>
          <p className="text-claude-text-muted leading-relaxed">
            Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium 
            doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore 
            veritatis et quasi architecto beatae vitae dicta sunt explicabo.
          </p>
        </section>

        {/* Section 3 - Physics */}
        <section className="max-w-4xl">
          <h2 className="text-4xl font-bold text-claude-text-primary mb-4">
            The Physics Behind It
          </h2>
          <h3 className="text-xl text-claude-primary mb-3">
            Standing Waves and Nodal Patterns
          </h3>
          <p className="text-lg text-claude-text-muted leading-relaxed mb-4">
            Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, 
            sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. 
            Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet.
          </p>
          <h3 className="text-xl text-claude-primary mb-3">
            Mathematical Foundations
          </h3>
          <p className="text-claude-text-muted leading-relaxed">
            Consectetur, adipisci velit, sed quia non numquam eius modi tempora incidunt 
            ut labore et dolore magnam aliquam quaerat voluptatem. Ut enim ad minima veniam, 
            quis nostrum exercitationem ullam corporis suscipit laboriosam.
          </p>
        </section>

        {/* Section 4 - Applications */}
        <section className="max-w-4xl">
          <h2 className="text-4xl font-bold text-claude-text-primary mb-4">
            Modern Applications
          </h2>
          <h3 className="text-xl text-claude-primary mb-3">
            From Science to Art
          </h3>
          <p className="text-lg text-claude-text-muted leading-relaxed mb-4">
            At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis 
            praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias 
            excepturi sint occaecati cupiditate non provident.
          </p>
          <h3 className="text-xl text-claude-primary mb-3">
            Engineering and Design
          </h3>
          <p className="text-claude-text-muted leading-relaxed">
            Similique sunt in culpa qui officia deserunt mollitia animi, id est laborum 
            et dolorum fuga. Et harum quidem rerum facilis est et expedita distinctio. 
            Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit.
          </p>
        </section>

        {/* Section 5 - Interactive Demo */}
        <section className="max-w-4xl">
          <h2 className="text-4xl font-bold text-claude-text-primary mb-4">
            Interactive Visualization
          </h2>
          <h3 className="text-xl text-claude-primary mb-3">
            Explore the Patterns Yourself
          </h3>
          <p className="text-lg text-claude-text-muted leading-relaxed mb-4">
            Quo minus id quod maxime placeat facere possimus, omnis voluptas assumenda est, 
            omnis dolor repellendus. Temporibus autem quibusdam et aut officiis debitis 
            aut rerum necessitatibus saepe eveniet ut et voluptates repudiandae sint.
          </p>
          <p className="text-claude-text-muted leading-relaxed">
            Et molestiae non recusandae. Itaque earum rerum hic tenetur a sapiente delectus, 
            ut aut reiciendis voluptatibus maiores alias consequatur aut perferendis doloribus 
            asperiores repellat.
          </p>
        </section>

        {/* Section 6 - Conclusion */}
        <section className="max-w-4xl">
          <h2 className="text-4xl font-bold text-claude-text-primary mb-4">
            The Beauty of Science
          </h2>
          <h3 className="text-xl text-claude-primary mb-3">
            Where Physics Meets Art
          </h3>
          <p className="text-lg text-claude-text-muted leading-relaxed mb-4">
            Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium 
            doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore 
            veritatis et quasi architecto beatae vitae dicta sunt explicabo.
          </p>
          <p className="text-claude-text-muted leading-relaxed">
            Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, 
            sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt.
          </p>
        </section>

      </div>

      {/* Right Canvas Area */}
      <div className="w-1/2 h-screen sticky top-0">
        <ChladniPatternsVisualization />
      </div>
    </div>
  );
}