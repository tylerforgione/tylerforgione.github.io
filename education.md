---
layout: page
title: Education
page_id: education
index: "04"
kicker: "Academic background"
subtitle: "Two degrees at McGill: first the mind, now the machine."
---
{% assign ed = site.data.education %}
<section class="degrees wrap">
  {% for d in ed.degrees %}
    <article class="degree" data-reveal>
      <p class="degree-idx mono">({% if forloop.index < 10 %}0{% endif %}{{ forloop.index }})</p>
      <h2 class="degree-title">{{ d.degree }}</h2>
      <p class="degree-school"><em>{{ d.school }}</em></p>
      <p class="degree-meta mono">
        <span class="status{% if d.status == 'In progress' %} status--live{% endif %}">{{ d.status }}</span>
        {% if d.when %}<span>{{ d.when }}</span>{% endif %}
      </p>
    </article>
  {% endfor %}
</section>

<section class="courses wrap">
  <div class="section-head">
    <p class="label mono" data-reveal>Coursework</p>
    <h2 class="section-title" data-split>Completed <em>courses</em><sup class="mono">({{ ed.completed.size }})</sup></h2>
  </div>
  <ul class="course-grid">
    {% for c in ed.completed %}
      {% assign dept = c.code | split: " " | first %}
      <li class="course course--{{ dept | downcase }}" data-reveal style="--d: {{ forloop.index0 | modulo: 4 }}">
        <span class="course-dept mono">{{ dept }}</span>
        <span class="course-num">{{ c.code | split: " " | last }}</span>
        <span class="course-name">{{ c.name }}</span>
      </li>
    {% endfor %}
  </ul>

  {% if ed.ongoing and ed.ongoing.size > 0 %}
    <div class="section-head">
      <p class="label mono" data-reveal>This term</p>
      <h2 class="section-title" data-split>In <em>progress</em></h2>
    </div>
    <ul class="course-grid">
      {% for c in ed.ongoing %}
        {% assign dept = c.code | split: " " | first %}
        <li class="course course--live" data-reveal>
          <span class="course-dept mono">{{ dept }}</span>
          <span class="course-num">{{ c.code | split: " " | last }}</span>
          <span class="course-name">{{ c.name }}</span>
        </li>
      {% endfor %}
    </ul>
  {% endif %}
</section>
