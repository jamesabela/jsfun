import turtle

# YOUR MISSION: edit this section.
def main():
    size = int(input("Present size (20-120): "))
    turtle.bgcolor("midnightblue")
    turtle.pencolor("red")
    turtle.fillcolor("firebrick")
    turtle.penup()
    turtle.goto(-size/2, -size/2)
    turtle.pendown()
    turtle.begin_fill()
    turtle.forward(size)
    turtle.left(90)
    turtle.forward(size)
    turtle.left(90)
    turtle.forward(size)
    turtle.left(90)
    turtle.forward(size)
    turtle.left(90)
    turtle.end_fill()
    perimeter = size * 4
    ribbon(size)
    print("Perimeter:", perimeter)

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
def ribbon(size):
    box(-size/2+size*0.42, -size/2, size*0.16, size, "gold")
    box(-size/2, -size/2+size*0.55, size, size*0.14, "gold")

main()
