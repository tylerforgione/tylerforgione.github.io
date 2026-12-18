---
layout: page
title: Projects
page_id: projects
index: "02"
kicker: "Index of work"
count_from: projects
subtitle: "Models, systems and small experiments: computer vision, language, sports numbers and pixels."
---
{% assign areas = site.data.projects | map: "area" | uniq %}
<section class="projects wrap">
  <div class="filters mono" role="group" aria-label="Filter projects" data-filters>
    <button type="button" class="chip is-active" data-filter="all" aria-pressed="true">All <sup>{{ site.data.projects.size }}</sup></button>
    {% for a in areas %}
      {% assign c = site.data.projects | where: "area", a %}
      <button type="button" class="chip" data-filter="{{ a | slugify }}" aria-pressed="false">{{ a }} <sup>{{ c.size }}</sup></button>
    {% endfor %}
  </div>

  <div class="project-grid">
    {% for p in site.data.projects %}
      <article class="project" data-area="{{ p.area | slugify }}" data-reveal>
        <figure class="project-media">
          {% if p.image %}
            <img src="{{ p.image | relative_url }}" alt="{{ p.title }}" loading="lazy" />
          {% elsif p.figure %}
            {% include figures/{{ p.figure }}.svg %}
          {% else %}
            <div class="project-ph" aria-hidden="true"><span class="mono">Preview coming soon</span></div>
          {% endif %}
        </figure>
        <div class="project-body">
          <div class="project-meta mono">
            <span>{% if forloop.index < 10 %}0{% endif %}{{ forloop.index }}</span>
            <span>{{ p.area }}</span>
            <span>{{ p.year }}</span>
            <span class="status{% if p.status == 'In progress' %} status--live{% endif %}">{{ p.status }}</span>
          </div>
          <h2 class="project-title">{{ p.title }}</h2>
          <p class="project-desc">{{ p.description }}</p>
          <ul class="tags mono">
            {% for t in p.methods %}<li>{{ t }}</li>{% endfor %}
          </ul>
          <div class="project-links mono">
            {% if p.links.code %}<a class="btn-line" href="{{ p.links.code }}" target="_blank" rel="noopener">Code ↗</a>{% endif %}
            {% if p.links.demo %}<a class="btn-line" href="{{ p.links.demo }}" target="_blank" rel="noopener">Demo ↗</a>{% endif %}
            {% if p.links.paper %}<a class="btn-line" href="{{ p.links.paper | relative_url }}" target="_blank" rel="noopener">Write-up ↗</a>{% endif %}
          </div>
        </div>
      </article>
    {% endfor %}
  </div>
</section>
