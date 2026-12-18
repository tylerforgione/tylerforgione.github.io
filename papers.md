---
layout: page
title: Papers
page_id: papers
index: "03"
kicker: "Write-ups & reports"
count_from: papers
subtitle: "Every one of these is a PDF you can read right here."
---
{% assign papers = site.data.papers | sort: "year" | reverse %}
<section class="papers wrap">
  {% for w in papers %}
    <article class="paper" data-reveal>
      <div class="paper-year">{{ w.year }}</div>
      <div class="paper-main">
        <p class="paper-meta mono">
          <span>No. {% if forloop.index < 10 %}0{% endif %}{{ forloop.index }}</span>
          {% if w.authors %}<span>{{ w.authors }}</span>{% endif %}
          {% if w.status %}<span>{{ w.status }}</span>{% endif %}
        </p>
        <h2 class="paper-title">{{ w.title }}</h2>
        {% if w.abstract %}
          <details class="paper-abs">
            <summary class="mono"><span class="abs-open">Read abstract</span><span class="abs-close">Hide abstract</span><span class="plus" aria-hidden="true"></span></summary>
            <div class="paper-abs-body"><p>{{ w.abstract }}</p></div>
          </details>
        {% endif %}
      </div>
      <div class="paper-actions">
        {% if w.pdf %}<a class="round-btn" href="{{ w.pdf | relative_url }}" target="_blank" rel="noopener" data-cursor="Read"><span>PDF</span><span aria-hidden="true">↗</span></a>{% endif %}
        {% if w.link %}<a class="btn-line mono" href="{{ w.link }}" target="_blank" rel="noopener">External ↗</a>{% endif %}
      </div>
    </article>
  {% endfor %}
</section>
