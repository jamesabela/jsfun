import turtle

# YOUR MISSION: edit this section.
def main():
    layers = int(input("Layers (2-5): "))
    turtle.bgcolor("midnightblue")
    box(-12, -145, 24, 35, "sienna")
    width = 180
    y = -110
    count = 0
    for i in range(layers):
        branch(width, y)
        width = width - 25
        y = y + 35
        count = count + 1
    print("Layers:", count)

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
def branch(width, y):
    polygon([(-width/2,y),(width/2,y),(0,y+65)], "seagreen")
    box(-3, y+25, 6, 6, "gold")

main()
