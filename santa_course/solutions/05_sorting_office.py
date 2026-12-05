import turtle

# YOUR MISSION: edit this section.
def main():
    gift = input("Gift (toy/book/game): ").lower()
    turtle.bgcolor("midnightblue")
    if gift == "toy":
        colour = "red"
    elif gift == "book":
        colour = "royalblue"
    elif gift == "game":
        colour = "seagreen"
    else:
        colour = "unknown"
    if colour == "unknown":
        print("Unknown gift")
    else:
        present(-50, -50, 100, colour)
        print("Colour:", colour)

# --- GRAPHICS TOOLKIT: supplied code; no changes needed ---
def polygon(points, colour):
    turtle.penup()
    turtle.goto(points[0][0], points[0][1])
    turtle.pencolor(colour)
    turtle.fillcolor(colour)
    turtle.pendown()
    turtle.begin_fill()
    for x, y in points:
        turtle.goto(x, y)
    turtle.goto(points[0][0], points[0][1])
    turtle.end_fill()
    turtle.penup()

def box(x, y, w, h, colour):
    polygon([(x,y), (x+w,y), (x+w,y+h), (x,y+h)], colour)

def present(x, y, size, colour):
    box(x, y, size, size, colour)
    box(x+size*0.42, y, size*0.16, size, "gold")
    box(x, y+size*0.55, size, size*0.14, "gold")

main()
