use std::io::{self, Read};

fn parse_answers(line: &str) -> io::Result<Vec<u8>> {
    line.split_whitespace()
        .map(|value| {
            value
                .parse::<u8>()
                .ok()
                .filter(|answer| *answer < 4)
                .ok_or_else(|| io::Error::new(io::ErrorKind::InvalidData, "Invalid answer index"))
        })
        .collect()
}

fn main() -> io::Result<()> {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input)?;
    let mut lines = input.lines();
    let submitted = parse_answers(lines.next().unwrap_or_default())?;
    let expected = parse_answers(lines.next().unwrap_or_default())?;
    if submitted.is_empty() || submitted.len() > 80 || submitted.len() != expected.len() || lines.next().is_some() {
        return Err(io::Error::new(io::ErrorKind::InvalidData, "Expected matching sets of one to eighty answers"));
    }

    let matches: Vec<bool> = submitted.iter().zip(&expected).map(|(a, b)| a == b).collect();
    let correct = matches.iter().filter(|&&matched| matched).count();
    println!("{{\"correct\":{correct},\"matches\":{matches:?}}}");
    Ok(())
}
