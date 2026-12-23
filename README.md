# Deepam Bhardwaj · DevOps Portfolio

> I keep environments healthy, pipelines green and cloud bills sane.

This is my personal portfolio. I'm Deepam, a DevOps and DevSecOps engineer. I automate the path from commit to production:
- highly available AWS infrastructure;
- secure CI/CD pipelines with Jenkins and GitHub Actions;
- containerised workloads on Docker and Kubernetes;
- infrastructure as code with Terraform;
- monitoring with Prometheus and Grafana;
- cloud costs kept under control.

The site works like a small production system: it boots like a Docker build, has a terminal you can type into and a server room you can walk through, and the contact form opens a ticket.

**Open to DevOps / DevSecOps roles.**

---

## What's on the site

| Section | What it shows |
|---|---|
| **Intro** | Who I am and what I work on, with a typed `$ROLE` line and a pixel server-room game |
| **Services** | What I take care of: environments, CI/CD, cloud cost and infrastructure as code |
| **Work** | Projects I've worked on: the goal, what I did and the tools I used |
| **Process** | How a change moves from plan to production, shown as a pipeline run |
| **Stack** | The tools I use and how often I use them |
| **Experience** | My career so far |
| **Terminal** | A shell on `visitor@deepam-prod` you can type commands into |
| **Contact** | "Open a ticket": your message lands in my inbox and you get a confirmation email |

## Things to try

- **Walk the server room.** Use the arrow keys, or the on-screen pad on a phone, and press **E** to open a rack. Every rack holds part of the portfolio.
- **Use the terminal.** Type `help`. Then try `whoami`, `skills`, `projects`, `terraform plan` or `sudo hire`. **Tab** completes commands.
- **Open a ticket.** Pick a priority and write your message. The confirmation email gives you a ticket ID such as `DPM-20261223-4821`.
- **Find a dead end.** Any unknown address shows a traceroute-style 404 page.

Your first visit opens with a short Docker build log. Click or press any key to skip it.

---

## How it's built

The portfolio runs the way I'd run any small production service: two containers, one command, and no secrets in the code.

```
browser ──► nginx  (frontend container) ──/api──► FastAPI  (backend container) ──► Gmail SMTP
            serves the React site                 contact tickets · health check
                                                  maintenance switch
```

- **Frontend:** React and Vite, served by nginx, with separate layouts for phone, tablet and desktop.
- **Backend:** Python and FastAPI. It checks each ticket, filters out bots, limits how many tickets one visitor can send, and emails the ticket to me.
- **Containers:** Docker Compose runs both containers as non-root users, with health checks. Only nginx is published, and the backend can be reached only through it.
- **Configuration:** every setting comes from environment variables. Secrets stay out of Git and out of the images.
- **Maintenance mode:** one setting switches every visitor to a status page, with no code change.
- **Tests:** the backend has automated tests run with pytest.

## Repository layout

```
frontend/            the React site and its nginx config
backend/             the FastAPI service and its tests
docker-compose.yml   runs both containers together
```

---

## Contact

Open a ticket on the site, or email **deepam.devops@gmail.com**.
