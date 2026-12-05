import turtle

# YOUR MISSION: edit this section.
def main():
    def draw_house(x, y):
        box(x-19, y-15, 38, 30, "firebrick")
        polygon([(x-24,y+15),(x,y+34),(x+24,y+15)], "white")
        box(x-5, y-15, 10, 15, "gold")

    houses = int(input("Houses (1-5): "))
    turtle.bgcolor("midnightblue")
    box(-180, -65, 360, 10, "white")
    x = -140
    count = 0
    for i in range(houses):
        draw_house(x, -40)
        x = x + 70
        count = count + 1
    print("Houses:", count)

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
