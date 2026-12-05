import turtle

# YOUR MISSION: edit this section.
def main():
    route = input("Flight plan (N/E/S/W/D): ").upper()[:40]
    houses = [(1,0), (4,1), (0,3), (3,3), (4,4)]
    storms = [(2,1), (2,3)]
    delivered = [False, False, False, False, False]
    col = 0
    row = 0
    fuel = 100
    count = 0
    score = 0
    index = 0
    draw_map(houses, storms)
    while index < len(route) and fuel > 0 and count < len(houses):
        command = route[index]
        if command == "D":
            for i in range(len(houses)):
                if houses[i] == (col, row) and not delivered[i]:
                    delivered[i] = True
                    count = count + 1
                    score = score + 100
                    delivered_mark(col, row)
        elif command in "NESW":
            new_col, new_row = move(col, row, command)
            if 0 <= new_col <= 4 and 0 <= new_row <= 4:
                if (new_col, new_row) in storms:
                    fuel = fuel - 15
                else:
                    fuel = fuel - 5
                if fuel < 0:
                    fuel = 0
                trail(col, row, new_col, new_row)
                col = new_col
                row = new_row
        index = index + 1
    sleigh(col, row)
    print("Delivered:", count)
    print("Score:", score)
    print("Fuel:", fuel)
    print("Position:", col, row)
    if count == len(houses):
        print("Christmas saved!")
    else:
        print("Mission incomplete")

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
def house(x, y):
    box(x-19, y-15, 38, 30, "firebrick")
    polygon([(x-24,y+15),(x,y+34),(x+24,y+15)], "white")
    box(x-5, y-15, 10, 15, "gold")
def point(col, row):
    return -140 + col*70, -140 + row*70

def line(x1, y1, x2, y2, colour, width):
    turtle.penup()
    turtle.goto(x1, y1)
    turtle.pencolor(colour)
    turtle.pensize(width)
    turtle.pendown()
    turtle.goto(x2, y2)
    turtle.penup()

def draw_map(houses, storms):
    turtle.bgcolor("midnightblue")
    for i in range(6):
        p = -175 + 70*i
        line(p, -175, p, 175, "slateblue", 1)
        line(-175, p, 175, p, "slateblue", 1)
    for col, row in houses:
        x, y = point(col, row)
        house(x, y-5)
    for col, row in storms:
        x, y = point(col, row)
        line(x-15, y, x+15, y, "cyan", 3)
        line(x, y-15, x, y+15, "cyan", 3)
        line(x-10, y-10, x+10, y+10, "cyan", 3)
        line(x-10, y+10, x+10, y-10, "cyan", 3)
    x, y = point(0, 0)
    box(x-10, y-10, 20, 20, "seagreen")

def trail(old_col, old_row, col, row):
    x1, y1 = point(old_col, old_row)
    x2, y2 = point(col, row)
    line(x1, y1, x2, y2, "gold", 3)

def delivered_mark(col, row):
    x, y = point(col, row)
    present(x+8, y-25, 16, "seagreen")

def sleigh(col, row):
    x, y = point(col, row)
    polygon([(x-17,y-5),(x+14,y-5),(x+22,y+9),
             (x+12,y+9),(x+7,y+2),(x-17,y+2)], "red")
    line(x-20,y-10,x+20,y-10,"gold",3)
    turtle.penup()
    turtle.goto(x,y)
def move(col, row, command):
    if command == "N":
        row = row + 1
    elif command == "S":
        row = row - 1
    elif command == "E":
        col = col + 1
    elif command == "W":
        col = col - 1
    return col, row

main()
