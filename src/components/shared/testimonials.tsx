import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const testimonials = [
  {
    name: "Rubi",
    company: "Lokal.so",
    content: "This is the most advanced online exam platform I've ever seen.",
    initials: "RB",
    image: "https://ph-avatars.imgix.net/7158713/f85caa01-90ce-4b50-ab4e-85605e69dd2e.png",
  },
  {
    name: "Masum Parvej",
    company: "HugeIcons",
    content: "The question library idea is smart. I remember wasting hours recreating similar questions for different exams.",
    initials: "MP",
    image: "https://ph-avatars.imgix.net/1951476/275cab25-d286-4cd1-ba01-43689e54846f.jpeg",
  },
  {
    name: "Blank",
    handle: "@blankwebdev",
    content: "Real-time monitoring can really change the game for both students and teachers. I love that you're focusing on user-friendliness too—makes such a difference!",
    initials: "BW",
    image: "https://ph-avatars.imgix.net/3975171/b8c4c77b-c5be-41b0-b408-436e7a3a4203.png",
  },
  {
    name: "Lev Kerzhner",
    company: "AutonomyAI",
    content: "Love the concept :) Upvoted + shared on our company channels!",
    initials: "LK",
    image: "https://ph-avatars.imgix.net/2102346/11d165d6-ca31-4b5f-995c-15031b5250ea.jpeg",
  },
  {
    name: "Henry",
    content: "It sounds like a breakthrough tool for student assessments. Instant monitoring of exam progress seems incredibly beneficial for both educators and students.",
    initials: "HY",
    image: "https://ph-avatars.imgix.net/7319792/5e522ed7-6afc-4e57-b00c-16de59988af1.jpeg",
  },
  {
    name: "Jayesh Gohel",
    company: "Eatrev",
    content: "Evaly helps teachers check student tests quickly. It gives instant scores and easy ways to watch how students do. This helps teachers understand students better.",
    initials: "JG",
    image: "https://ph-avatars.imgix.net/7108525/02f62acf-175d-44a9-b27c-8d26effa634e.jpeg",
  },
  {
    name: "Agustinus Nathaniel",
    company: "Stealth Startup",
    content: "So rad! I believe there'll be many education institutions that want this piece of gem.",
    initials: "AN",
    image: "https://pbs.twimg.com/profile_images/1727554474473119744/O25L_hvl_400x400.jpg",
  },
  {
    name: "Ahda Hardyatmaka",
    content: "It's changed so much since I last saw Evaly. Nice landing page. I really love the live assessment view. Good job!",
    initials: "AH",
  },
];

function TestimonialCard({ testimonial }: { testimonial: typeof testimonials[0] }) {
  return (
    <div className="p-4 rounded-xl border bg-card flex flex-col h-full">
      <div className="flex items-center gap-3 mb-3">
        <Avatar className="size-8">
          {testimonial.image && <AvatarImage src={testimonial.image} alt={testimonial.name} />}
          <AvatarFallback className="text-xs font-medium bg-primary/10 text-primary">
            {testimonial.initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{testimonial.name}</p>
          <p className="text-xs text-muted-foreground truncate">
            {testimonial.company || testimonial.handle}
          </p>
        </div>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
        "{testimonial.content}"
      </p>
    </div>
  );
}

export function Testimonials() {
  return (
    <section className="py-16 md:py-20 bg-background">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-medium tracking-tight mb-4">
            What people are saying
          </h2>
          <p className="text-sm text-muted-foreground">
            Early feedback from the community
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard key={index} testimonial={testimonial} />
          ))}
        </div>
      </div>
    </section>
  );
}
