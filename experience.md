---
layout: page
title: Experience
page_id: experience
index: "05"
kicker: "Research & work"
count_from: experience
subtitle: "From running psych experiments to shipping full-stack code."
---
<section class="timeline wrap">
  {% for e in site.data.experience %}
    <article class="job" data-reveal>
      <div class="job-when mono">
        <span>{{ e.start }}</span>
        {% if e.end != e.start %}<span class="job-dash" aria-hidden="true"></span><span>{{ e.end }}</span>{% endif %}
      </div>
      <div class="job-main">
        <h2 class="job-role">{{ e.role }}</h2>
        <p class="job-org"><em>{{ e.org }}</em>{% if e.location %}<span class="mono">{{ e.location }}</span>{% endif %}</p>
      </div>
      <div class="job-points">
        {% if e.points and e.points.size > 0 %}
          <ul>{% for pt in e.points %}<li>{{ pt }}</li>{% endfor %}</ul>
        {% endif %}
      </div>
    </article>
  {% endfor %}
</section>
